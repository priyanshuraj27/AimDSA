import mongoose from 'mongoose';
import dotenv from 'dotenv';

dotenv.config();

const userSchema = new mongoose.Schema({
    username: String,
    email: String,
    fullName: String,
    password: String,
    avatar: String,
    refreshToken: String
}, {timestamps: true});

async function checkUsers() {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('Connected to MongoDB');
        
        const User = mongoose.model('User', userSchema);
        
        const count = await User.countDocuments();
        console.log(`\nTotal users in database: ${count}`);
        
        const users = await User.find({}).limit(10);
        console.log('\nUsers:');
        users.forEach((u, i) => {
            console.log(`${i + 1}. Username: "${u.username}", Email: "${u.email}", FullName: "${u.fullName}"`);
        });
        
        // Try to find the specific user
        console.log('\n--- Searching for priyanshutest1@gmail.com ---');
        const testUser = await User.findOne({email: 'priyanshutest1@gmail.com'});
        console.log('Found by email:', !!testUser);
        if (testUser) {
            console.log('User details:', {
                username: testUser.username,
                email: testUser.email,
                fullName: testUser.fullName
            });
        }
        
        process.exit(0);
    } catch (error) {
        console.error('Error:', error);
        process.exit(1);
    }
}

checkUsers();
