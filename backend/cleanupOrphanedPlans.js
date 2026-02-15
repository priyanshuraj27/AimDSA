import mongoose from 'mongoose';
import dotenv from 'dotenv';
import { Plan } from './src/models/plan.models.js';
import { Target } from './src/models/target.models.js';
import { Question } from './src/models/question.models.js';

dotenv.config();

const cleanupOrphanedPlans = async () => {
    try {
        console.log('🔌 Connecting to MongoDB...');
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('✅ Connected to MongoDB\n');

        console.log('🔍 Finding problematic plans...\n');

        // Get all plans
        const allPlans = await Plan.find({}).lean();
        console.log(`📊 Total plans in database: ${allPlans.length}`);

        // Check each plan for issues
        const orphanedPlans = []; // Plans with no targets
        const invalidPlans = []; // Plans with targets but invalid question references

        for (const plan of allPlans) {
            const targets = await Target.find({ plan: plan._id }).lean();

            if (targets.length === 0) {
                orphanedPlans.push(plan);
                continue;
            }

            // Check if targets have valid question references
            let hasInvalidTargets = false;
            for (const target of targets) {
                if (target.question) {
                    const questionExists = await Question.exists({ _id: target.question });
                    if (!questionExists) {
                        hasInvalidTargets = true;
                        break;
                    }
                }
            }

            if (hasInvalidTargets) {
                invalidPlans.push({ plan, targetCount: targets.length });
            }
        }

        console.log(`🗑️  Found ${orphanedPlans.length} orphaned plans (no targets)`);
        console.log(`⚠️  Found ${invalidPlans.length} plans with invalid question references\n`);

        // Display and clean orphaned plans
        if (orphanedPlans.length > 0) {
            console.log('═══════════════════════════════════════');
            console.log('Orphaned Plans (will be deleted):');
            console.log('═══════════════════════════════════════');
            orphanedPlans.forEach((plan, index) => {
                console.log(`${index + 1}. ${plan.title}`);
                console.log(`   ID: ${plan._id}`);
                console.log(`   User: ${plan.user}`);
                console.log(`   Created: ${plan.createdAt}\n`);
            });

            const orphanedIds = orphanedPlans.map(p => p._id);
            const deleteResult = await Plan.deleteMany({ _id: { $in: orphanedIds } });
            console.log(`✅ Deleted ${deleteResult.deletedCount} orphaned plans\n`);
        }

        // Display and clean plans with invalid targets
        if (invalidPlans.length > 0) {
            console.log('═══════════════════════════════════════');
            console.log('Plans with Invalid Question References (will be deleted):');
            console.log('═══════════════════════════════════════');
            invalidPlans.forEach((item, index) => {
                console.log(`${index + 1}. ${item.plan.title}`);
                console.log(`   ID: ${item.plan._id}`);
                console.log(`   User: ${item.plan.user}`);
                console.log(`   Targets: ${item.targetCount}`);
                console.log(`   Created: ${item.plan.createdAt}\n`);
            });

            const invalidPlanIds = invalidPlans.map(p => p.plan._id);

            // Delete targets first
            const targetDeleteResult = await Target.deleteMany({ plan: { $in: invalidPlanIds } });
            console.log(`🗑️  Deleted ${targetDeleteResult.deletedCount} invalid targets`);

            // Then delete plans
            const planDeleteResult = await Plan.deleteMany({ _id: { $in: invalidPlanIds } });
            console.log(`✅ Deleted ${planDeleteResult.deletedCount} plans with invalid references\n`);
        }

        if (orphanedPlans.length === 0 && invalidPlans.length === 0) {
            console.log('✨ No problematic plans found. Database is clean!');
        } else {
            console.log('🎉 Cleanup complete!\n');
        }

    } catch (error) {
        console.error('❌ Error during cleanup:', error);
    } finally {
        await mongoose.connection.close();
        console.log('🔌 Database connection closed');
        process.exit(0);
    }
};

cleanupOrphanedPlans();
