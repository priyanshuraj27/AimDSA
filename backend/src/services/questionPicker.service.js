import { Question } from "../models/question.models.js";

/**
 * Optimized helper to pick N random questions using MongoDB aggregation.
 */
const pickRandomQuestions = async ({ query, count }) => {
    try {
        const pipeline = [
            { $match: query },
            { $sample: { size: count } },
            { $project: { questionId: 1, title: 1, titleSlug: 1, difficulty: 1, companies: 1, topic: 1, url: 1 } }
        ];
        return await Question.aggregate(pipeline);
    } catch (error) {
        console.error("Error in aggregations:", error);
        return [];
    }
};

/**
 * Service to pick a single DSA question (Legacy wrapper).
 */
export const pickQuestion = async ({ difficulty, targetCompany } = {}) => {
    let query = {};
    
    // Difficulty Filter
    if (difficulty) {
        if (typeof difficulty === 'string' && ['Easy', 'Medium', 'Hard'].includes(difficulty)) {
            query.difficulty = difficulty;
        } else if (typeof difficulty === 'object') {
            query.difficulty = difficulty;
        } else {
             query.difficulty = { $in: ['Medium', 'Hard'] };
        }
    } else {
        query.difficulty = { $in: ['Medium', 'Hard'] };
    }

    // Company Filter
    if (targetCompany) {
        query['companies.name'] = { $regex: new RegExp(targetCompany, 'i') };
    }

    const results = await pickRandomQuestions({ query, count: 1 });
    return results[0] || null;
};

/**
 * Service to pick an interview session (N questions) - Optimized.
 */
export const pickInterviewSession = async ({ difficulty, targetCompany, count = 2 } = {}) => {
    try {
        let questions = [];
        const companyQuery = targetCompany ? { 'companies.name': { $regex: new RegExp(targetCompany, 'i') } } : {};

        // STRATEGY 1: Attempt to fetch requests based on difficulty mode
        if (difficulty === 'mixed') {
            // Mixed: 1 Med + 1 Hard (assuming count=2)
            // Execute in PARALLEL for speed
            const [meds, hards] = await Promise.all([
                pickRandomQuestions({ 
                    query: { ...companyQuery, difficulty: 'Medium' }, 
                    count: 1 
                }),
                pickRandomQuestions({ 
                    query: { ...companyQuery, difficulty: 'Hard' }, 
                    count: 1 
                })
            ]);
            questions = [...meds, ...hards];

        } else {
            // Same Difficulty: Fetch all N at once
            // Validation for difficulty string vs object is handled by mongoose usually, but let's be safe if passing direct to match
            let diffQuery = { $in: ['Medium', 'Hard'] };
            if (difficulty) {
                 if (typeof difficulty === 'string' && ['Easy', 'Medium', 'Hard'].includes(difficulty)) {
                     diffQuery = difficulty;
                 } else if (typeof difficulty === 'object') {
                     diffQuery = difficulty;
                 }
            }
            
            questions = await pickRandomQuestions({
                query: { ...companyQuery, difficulty: diffQuery },
                count: count
            });
        }

        // STRATEGY 2: Fallback to Global Pool (Ignore Company) if not enough questions
        if (questions.length < count) {
            console.log(`[Picker] Not enough company questions (${questions.length}/${count}). Trying global pool.`);
            
            // Calculate how many more we need
            const needed = count - questions.length;
            const existingIds = questions.map(q => q.questionId);

            // Try to fetch filler questions of 'Medium' or 'Hard' generally
            // We use $nin to exclude already picked ones
            const globalQuery = {
                questionId: { $nin: existingIds },
                difficulty: { $in: ['Medium', 'Hard'] }
            };

            const fillers = await pickRandomQuestions({
                query: globalQuery,
                count: needed
            });
            
            questions = [...questions, ...fillers];
        }

        // STRATEGY 3: Ultimate Fallback (Any difficulty, Any company)
        if (questions.length < count) {
            console.log(`[Picker] Still parsing... Ultimate fallback.`);
            const needed = count - questions.length;
            const existingIds = questions.map(q => q.questionId);
            
            const lastResort = await pickRandomQuestions({
                query: { questionId: { $nin: existingIds } },
                count: needed
            });
            questions = [...questions, ...lastResort];
        }

        return questions;

    } catch (error) {
        console.error("Error picking interview session:", error);
        throw error;
    }
};
