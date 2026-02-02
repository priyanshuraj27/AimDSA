import mongoose from 'mongoose';
import dotenv from 'dotenv';

dotenv.config();

const questionSchema = new mongoose.Schema({
    questionId: Number,
    title: String,
    url: String,
    difficulty: String,
    topic: [String],
    companies: [{
        name: String,
        frequency: String,
        timePeriod: String,
        acceptanceRate: String
    }]
}, {timestamps: true});

async function checkDatabase() {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('Connected to MongoDB');
        
        const Question = mongoose.model('Question', questionSchema);
        
        const questionCount = await Question.countDocuments();
        console.log(`\nTotal questions in database: ${questionCount}`);
        
        if (questionCount > 0) {
            const sampleQuestions = await Question.find({}).limit(3);
            console.log('\nSample questions:');
            sampleQuestions.forEach((q, i) => {
                console.log(`\n${i + 1}. Question ${q.questionId}: ${q.title}`);
                console.log(`   Topic: ${q.topic?.join(', ') || 'None'}`);
                console.log(`   Companies: ${q.companies?.map(c => c.name).join(', ') || 'None'}`);
            });
            
            // Get distinct companies
            const companies = await Question.distinct('companies.name');
            console.log(`\nTotal unique companies: ${companies.length}`);
            console.log('First 10 companies:', companies.slice(0, 10));
        } else {
            console.log('\n⚠️ No questions found in database!');
            console.log('You need to run: npm run seed');
        }
        
        process.exit(0);
    } catch (error) {
        console.error('Error:', error);
        process.exit(1);
    }
}

checkDatabase();
