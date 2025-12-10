import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import { Question } from './src/models/question.models.js';
import connectDB from './src/db/index.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const CSV_BASE_PATH = path.join(__dirname, '../Frontend/public/leetcode-companywise-interview-questions-master');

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

async function seedDatabase() {
    try {
        await connectDB();
        console.log('Connected to database');
        
        // Clear existing questions
        await Question.deleteMany({});
        console.log('Cleared existing questions');
        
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
        
        console.log(`Processed ${questionMap.size} unique questions`);
        
        const questionsArray = Array.from(questionMap.values());
        const batchSize = 100;
        
        for (let i = 0; i < questionsArray.length; i += batchSize) {
            const batch = questionsArray.slice(i, i + batchSize);
            await Question.insertMany(batch, { ordered: false }).catch(err => {
                if (err.code !== 11000) throw err;
            });
            console.log(`Inserted batch ${Math.floor(i / batchSize) + 1}/${Math.ceil(questionsArray.length / batchSize)}`);
        }
        
        const totalQuestions = await Question.countDocuments();
        const totalCompanies = await Question.distinct('companies.name');
        
        console.log('\n✅ Seeding completed!');
        console.log(`   Questions: ${totalQuestions}`);
        console.log(`   Companies: ${totalCompanies.length}`);
        
        process.exit(0);
    } catch (error) {
        console.error('❌ Seeding failed:', error);
        process.exit(1);
    }
}

seedDatabase();
