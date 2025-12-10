import mongoose from 'mongoose';
import dotenv from 'dotenv';

dotenv.config();

const questionStatusSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },
    question: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Question"
    },
    questionId: String,
    company: String,
    isCompleted: Boolean,
    completedAt: Date,
    notes: String
}, { timestamps: true });

const userSchema = new mongoose.Schema({
    username: String,
    email: String,
    fullName: String
});

async function checkQuestionStatuses() {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('Connected to MongoDB');
        
        const QuestionStatus = mongoose.model('QuestionStatus', questionStatusSchema);
        const User = mongoose.model('User', userSchema);
        
        // Count total statuses
        const totalStatuses = await QuestionStatus.countDocuments();
        console.log(`\nTotal question statuses in database: ${totalStatuses}`);
        
        if (totalStatuses > 0) {
            // Get sample statuses
            const sampleStatuses = await QuestionStatus.find({})
                .populate('user', 'username email')
                .limit(10);
            
            console.log('\nSample question statuses:');
            sampleStatuses.forEach((status, i) => {
                console.log(`\n${i + 1}. User: ${status.user?.username || 'N/A'}`);
                console.log(`   Question ID: ${status.questionId}`);
                console.log(`   Company: ${status.company}`);
                console.log(`   Completed: ${status.isCompleted}`);
                console.log(`   Completed At: ${status.completedAt || 'N/A'}`);
            });
            
            // Group by user
            const statusesByUser = await QuestionStatus.aggregate([
                {
                    $group: {
                        _id: '$user',
                        totalCompleted: {
                            $sum: { $cond: ['$isCompleted', 1, 0] }
                        },
                        totalQuestions: { $sum: 1 }
                    }
                }
            ]);
            
            console.log('\n--- Statuses by User ---');
            for (const userStats of statusesByUser) {
                const user = await User.findById(userStats._id);
                console.log(`${user?.username || 'Unknown'}: ${userStats.totalCompleted} completed out of ${userStats.totalQuestions}`);
            }
        } else {
            console.log('\n⚠️ No question statuses found!');
            console.log('This is normal if you haven\'t marked any questions as complete yet.');
        }
        
        process.exit(0);
    } catch (error) {
        console.error('Error:', error);
        process.exit(1);
    }
}

checkQuestionStatuses();
