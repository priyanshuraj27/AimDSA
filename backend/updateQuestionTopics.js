import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { parse } from 'csv-parse';
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import { Question } from './src/models/question.models.js';
import connectDB from './src/db/index.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const CSV_PATH = path.join(__dirname, 'public/leetcode_problems.csv');

/**
 * Parse topics string from CSV (e.g. "['Array', 'Dynamic Programming']") to array.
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

async function updateQuestionTopics() {
    const topicMap = new Map(); // questionId (string) -> string[]

    await new Promise((resolve, reject) => {
        const parser = fs.createReadStream(CSV_PATH)
            .pipe(parse({
                columns: true,
                skip_empty_lines: true,
                trim: true,
                relax_column_count: true,
                quote: '"',
                escape: '"',
            }));

        parser.on('data', (row) => {
            const id = row.frontendQuestionId?.toString().trim();
            if (!id) return;
            const topics = parseTopicsString(row.topics);
            if (topics.length > 0) {
                topicMap.set(id, topics);
            }
        });

        parser.on('error', reject);
        parser.on('end', resolve);
    });

    console.log(`Parsed topics for ${topicMap.size} questions from CSV`);

    await connectDB();

    let updated = 0;
    let skipped = 0;
    const batchSize = 100;
    const entries = Array.from(topicMap.entries());

    for (let i = 0; i < entries.length; i += batchSize) {
        const batch = entries.slice(i, i + batchSize);
        const result = await Question.bulkWrite(
            batch.map(([questionId, topic]) => ({
                updateOne: {
                    filter: { questionId },
                    update: { $set: { topic } },
                },
            }))
        );
        updated += result.modifiedCount;
        skipped += batch.length - (result.modifiedCount + result.matchedCount);
        console.log(`Processed batch ${Math.floor(i / batchSize) + 1}/${Math.ceil(entries.length / batchSize)}`);
    }

    const inDb = await Question.countDocuments({ questionId: { $in: entries.map(([id]) => id) } });
    console.log('\n✅ Topic update completed!');
    console.log(`   Questions in CSV with topics: ${topicMap.size}`);
    console.log(`   Questions updated in DB: ${updated}`);
    console.log(`   Questions in DB that matched: ${inDb}`);

    process.exit(0);
}

updateQuestionTopics().catch((err) => {
    console.error('❌ Failed:', err);
    process.exit(1);
});
