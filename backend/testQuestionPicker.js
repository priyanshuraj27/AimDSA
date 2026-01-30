import mongoose from 'mongoose';
import dotenv from 'dotenv';
import { pickQuestion } from './src/services/questionPicker.service.js';

dotenv.config();

async function test() {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log("Connected to MongoDB");

        // Test 1: Default (Medium-Hard mix)
        console.log("\n--- Test 1: Default (Medium/Hard) ---");
        const q1 = await pickQuestion();
        console.log(`Picked: ${q1.title} (${q1.difficulty})`);
        
        // Test 2: Explicit Difficulty (Easy)
        console.log("\n--- Test 2: Explicit Easy ---");
        const q2 = await pickQuestion({ difficulty: 'Easy' });
        console.log(`Picked: ${q2.title} (${q2.difficulty})`);

        // Test 3: Company Target (Google)
        // We'll run this multiple times to see if we get Google questions more often
        console.log("\n--- Test 3: Target Company (Google) [Running 10 times] ---");
        let googleCount = 0;
        for (let i = 0; i < 10; i++) {
            const q = await pickQuestion({ targetCompany: 'google' });
            const isGoogle = q.companies.some(c => c.name === 'google');
            if (isGoogle) googleCount++;
            // concise log
            // console.log(`${i+1}. ${q.title} - Google? ${isGoogle}`);
        }
        console.log(`Result: ${googleCount}/10 were Google questions.`);

        process.exit(0);
    } catch (error) {
        console.error(error);
        process.exit(1);
    }
}

test();
