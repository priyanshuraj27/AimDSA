
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import { Question } from './src/models/question.models.js';

dotenv.config();

const connectDB = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log("MongoDB Connected");
    } catch (error) {
        console.error("Connection error", error);
        process.exit(1);
    }
};

const checkQuestion = async () => {
    await connectDB();
    
    try {
        // "Immediate Food Delivery II" was the one from step 247
        const question = await Question.findOne({ title: "Immediate Food Delivery II" });
        
        if (question) {
            console.log(`Question Found: ${question.title}`);
            console.log(`Description Length: ${question.description ? question.description.length : 0}`);
            console.log(`Has Test Cases: ${question.testCases && question.testCases.length > 0}`);
            console.log(`Description Preview: ${question.description ? question.description.substring(0, 50) + "..." : "N/A"}`);
        } else {
            console.log("Question not found!");
        }
    } catch (err) {
        console.error(err);
    } finally {
        await mongoose.disconnect();
    }
};

checkQuestion();
