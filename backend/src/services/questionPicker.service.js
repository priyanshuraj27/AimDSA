import { Question } from "../models/question.models.js";

/**
 * Service to pick a single DSA question for an interview session.
 */
export const pickQuestion = async ({ difficulty, targetCompany } = {}) => {
    try {
        // 1. Difficulty Filter
        let difficultyFilter;
        if (difficulty) {
            // User specified difficulty
            difficultyFilter = difficulty; // 'Easy', 'Medium', 'Hard'
            // Basic validation
            if (!['Easy', 'Medium', 'Hard'].includes(difficultyFilter)) {
                // Fallback to default if invalid input, or throw? 
                // System default is Medium-Hard.
                difficultyFilter = { $in: ['Medium', 'Hard'] };
            }
        } else {
            // Default: Medium-Hard
            difficultyFilter = { $in: ['Medium', 'Hard'] };
        }

        // 2. Build Query
        const query = {
            difficulty: difficultyFilter
        };

        // If targetCompany is provided, we prefer questions from that company,
        // but we still want a valid pool.
        // Strategy: Fetch ALL matching difficulty questions, then apply weighting in code.
        // Just fetching all might be heavy if DB is huge (3000 questions). 
        // 3000 is small enough to fetch ID + difficulty + companies field.
        
        const candidates = await Question.find(query)
            .select('questionId title titleSlug difficulty companies topic url')
            .lean();

        if (candidates.length === 0) {
            throw new Error("No questions found matching criteria.");
        }

        // 3. Apply Weighting
        const weightedPool = candidates.map(q => {
            let weight = 1;

            // Company Weighting
            if (targetCompany) {
                const hasCompany = q.companies.some(c => 
                    c.name.toLowerCase() === targetCompany.toLowerCase()
                );
                if (hasCompany) {
                    weight = 5; // 5x boost for target company
                }
            }

            // Optional: Frequency weighting (if we had accurate freq data)
            // Optional: Topic balancing (if we had user history)

            return { question: q, weight };
        });

        // 4. Weighted Random Selection
        const totalWeight = weightedPool.reduce((sum, item) => sum + item.weight, 0);
        let randomVal = Math.random() * totalWeight;

        let selectedQuestion = null;
        for (const item of weightedPool) {
            randomVal -= item.weight;
            if (randomVal <= 0) {
                selectedQuestion = item.question;
                break;
            }
        }
        
        // Fallback (rounding errors)
        if (!selectedQuestion) {
            selectedQuestion = weightedPool[weightedPool.length - 1].question;
        }

        return selectedQuestion;

    } catch (error) {
        console.error("Error in question picker:", error);
        throw error;
    }
};
