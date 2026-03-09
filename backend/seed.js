import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { parse } from 'csv-parse';
import dotenv from 'dotenv';
import { Question } from './src/models/question.models.js';
import connectDB from './src/db/index.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const CSV_BASE_PATH = path.join(__dirname, '../Frontend/public/leetcode-companywise-interview-questions-master');
const TOPICS_CSV_PATH = path.join(__dirname, 'public/leetcode_problems.csv');

const timePeriodMap = {
    'thirty-days': '30-days',
    'three-months': '3-months',
    'six-months': '6-months',
    'more-than-six-months': '6+ months',
    'all': 'all'
};

function parseCSV(csvContent) {
    const lines = csvContent.split('\n').filter(line => line.trim());
    const headers = lines[0].split(',').map(h => h.trim());
    
    return lines.slice(1).map(line => {
        const values = [];
        let current = '';
        let inQuotes = false;
        
        for (let char of line) {
            if (char === '"') {
                inQuotes = !inQuotes;
            } else if (char === ',' && !inQuotes) {
                values.push(current.trim());
                current = '';
            } else {
                current += char;
            }
        }
        values.push(current.trim());
        
        const obj = {};
        headers.forEach((header, index) => {
            obj[header] = values[index] || '';
        });
        return obj;
    });
}

/**
 * Parse topics string from leetcode_problems.csv (e.g. "['Array', 'Dynamic Programming']") to array.
 */
function parseTopicsString(str) {
    if (!str || typeof str !== 'string') return [];
    const trimmed = str.trim();
    if (!trimmed.startsWith('[') || !trimmed.endsWith(']')) return [];
    try {
        const inner = trimmed.slice(1, -1);
        if (!inner.trim()) return [];
        return inner.split(',').map(s => s.trim().replace(/^['"]|['"]$/g, '')).filter(Boolean);
    } catch {
        return [];
    }
}

/**
 * Load questionId -> topics[] from leetcode_problems.csv.
 */
async function loadTopicMap() {
    const topicMap = new Map();
    if (!fs.existsSync(TOPICS_CSV_PATH)) {
        console.log('Topics CSV not found, skipping topic load');
        return topicMap;
    }
    await new Promise((resolve, reject) => {
        const parser = fs.createReadStream(TOPICS_CSV_PATH).pipe(
            parse({
                columns: true,
                skip_empty_lines: true,
                trim: true,
                relax_column_count: true,
                quote: '"',
                escape: '"',
            })
        );
        parser.on('data', (row) => {
            const id = row.frontendQuestionId?.toString().trim();
            if (!id) return;
            const topics = parseTopicsString(row.topics);
            if (topics.length > 0) topicMap.set(id, topics);
        });
        parser.on('error', reject);
        parser.on('end', resolve);
    });
    console.log(`Loaded topics for ${topicMap.size} questions from leetcode_problems.csv`);
    return topicMap;
}

async function seedDatabase() {
    try {
        const topicMap = await loadTopicMap();

        await connectDB();
        console.log('Connected to database');

        const questionMap = new Map();
        const companies = fs.readdirSync(CSV_BASE_PATH)
            .filter(item => fs.statSync(path.join(CSV_BASE_PATH, item)).isDirectory());

        console.log(`Found ${companies.length} companies`);

        for (const company of companies) {
            const companyPath = path.join(CSV_BASE_PATH, company);
            const csvFiles = fs.readdirSync(companyPath).filter(f => f.endsWith('.csv'));

            for (const csvFile of csvFiles) {
                const timePeriod = csvFile.replace('.csv', '');
                const csvPath = path.join(companyPath, csvFile);
                const csvContent = fs.readFileSync(csvPath, 'utf-8');
                const questions = parseCSV(csvContent);

                questions.forEach(q => {
                    if (!q['ID'] || !q['Title']) return;

                    const questionId = q['ID'].toString(); // Store as string
                    const key = questionId;

                    if (!questionMap.has(key)) {
                        questionMap.set(key, {
                            questionId,
                            title: q['Title'],
                            url: q['URL'] || `https://leetcode.com/problems/${q['Title'].toLowerCase().replace(/\s+/g, '-')}/`,
                            difficulty: q['Difficulty'] || 'Medium',
                            companies: []
                        });
                    }

                    const question = questionMap.get(key);
                    question.companies.push({
                        name: company.toLowerCase(),
                        frequency: q['Frequency %'] || 'N/A',
                        timePeriod: timePeriodMap[timePeriod] || 'all',
                        acceptanceRate: q['Acceptance %'] || 'N/A'
                    });
                });
            }
        }

        console.log(`Processed ${questionMap.size} unique questions from CSV (add or update only)`);

        const questionsArray = Array.from(questionMap.values());
        const batchSize = 100;
        let inserted = 0;
        let updated = 0;

        for (let i = 0; i < questionsArray.length; i += batchSize) {
            const batch = questionsArray.slice(i, i + batchSize);
            const result = await Question.bulkWrite(
                batch.map((q) => ({
                    updateOne: {
                        filter: { questionId: q.questionId },
                        update: {
                            $set: {
                                title: q.title,
                                url: q.url,
                                difficulty: q.difficulty,
                                companies: q.companies,
                                topic: topicMap.get(q.questionId) || []
                            }
                        },
                        upsert: true
                    }
                }))
            );
            inserted += result.upsertedCount;
            updated += result.modifiedCount;
            console.log(`Batch ${Math.floor(i / batchSize) + 1}/${Math.ceil(questionsArray.length / batchSize)} (upserted: ${result.upsertedCount}, modified: ${result.modifiedCount})`);
        }

        const totalQuestions = await Question.countDocuments();
        const totalCompanies = await Question.distinct('companies.name');

        console.log('\n✅ Seeding completed!');
        console.log(`   Questions in CSV: ${questionMap.size}`);
        console.log(`   Inserted (new): ${inserted}`);
        console.log(`   Updated (existing): ${updated}`);
        console.log(`   Total questions in DB: ${totalQuestions}`);
        console.log(`   Companies: ${totalCompanies.length}`);

        process.exit(0);
    } catch (error) {
        console.error('❌ Seeding failed:', error);
        process.exit(1);
    }
}

seedDatabase();
