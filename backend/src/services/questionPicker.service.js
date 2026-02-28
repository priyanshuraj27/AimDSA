import { Question } from "../models/question.models.js";
import { QuestionStatus } from "../models/questionStatus.models.js";
import { getQuestionScoreForCompany } from "../utils/questionWeightUtils.js";

const CANDIDATE_POOL_SIZE = 50;

/**
 * Optimized helper to pick N random questions using MongoDB aggregation (pure random).
 * Used for fallbacks when weighted selection is not needed.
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
 * Weighted random pick: given array of items with .weight, pick one and return it plus remaining items.
 */
function weightedPickOne(pool) {
    const totalWeight = pool.reduce((sum, item) => sum + item.weight, 0);
    if (totalWeight <= 0) return { picked: pool[0]?.item, remaining: pool.filter((_, i) => i !== 0) };
    let r = Math.random() * totalWeight;
    for (let i = 0; i < pool.length; i++) {
        r -= pool[i].weight;
        if (r <= 0) {
            const picked = pool[i];
            const remaining = pool.slice(0, i).concat(pool.slice(i + 1));
            return { picked: picked.item, remaining };
        }
    }
    const last = pool[pool.length - 1];
    return { picked: last.item, remaining: pool.slice(0, -1) };
}

/**
 * Fetch candidate questions for a given query, then apply company-based weighting and optional topic diversity.
 */
async function pickWeightedCandidates({ query, count, targetCompany, excludeQuestionIds = [], topicDiversityFrom = [] }) {
    const match = { ...query };
    if (excludeQuestionIds.length > 0) {
        match.questionId = { ...(match.questionId && typeof match.questionId === "object" ? match.questionId : {}), $nin: excludeQuestionIds };
    }
    const pipeline = [
        { $match: match },
        { $limit: CANDIDATE_POOL_SIZE },
        { $project: { questionId: 1, title: 1, titleSlug: 1, difficulty: 1, companies: 1, topic: 1, url: 1 } }
    ];
    const candidates = await Question.aggregate(pipeline);
    if (candidates.length === 0) return [];

    const topicSet = new Set();
    topicDiversityFrom.forEach(q => (q.topic || []).forEach(t => topicSet.add(t)));

    const pool = candidates.map(q => {
        let weight = targetCompany ? getQuestionScoreForCompany(q, targetCompany) : 1;
        if (topicSet.size > 0 && q.topic?.length) {
            const overlap = (q.topic || []).filter(t => topicSet.has(t)).length;
            if (overlap > 0) weight *= 0.25;
        }
        return { item: q, weight: Math.max(0.01, weight) };
    });

    const results = [];
    let remaining = pool;
    for (let i = 0; i < count && remaining.length > 0; i++) {
        const { picked, remaining: next } = weightedPickOne(remaining);
        if (picked) {
            results.push(picked);
            (picked.topic || []).forEach(t => topicSet.add(t));
        }
        remaining = next;
    }
    return results;
}

/**
 * Service to pick a single DSA question (Legacy wrapper).
 */
export const pickQuestion = async ({ difficulty, targetCompany } = {}) => {
    let query = {};

    if (difficulty) {
        if (typeof difficulty === "string" && ["Easy", "Medium", "Hard"].includes(difficulty)) {
            query.difficulty = difficulty;
        } else if (typeof difficulty === "object") {
            query.difficulty = difficulty;
        } else {
            query.difficulty = { $in: ["Medium", "Hard"] };
        }
    } else {
        query.difficulty = { $in: ["Medium", "Hard"] };
    }

    if (targetCompany) {
        query["companies.name"] = { $regex: new RegExp(targetCompany, "i") };
    }

    const results = await pickRandomQuestions({ query, count: 1 });
    return results[0] || null;
};

/**
 * Service to pick an interview session (N questions) with frequency/recency weighting and topic diversity.
 * When userId is provided, excludes the user's completed questions from the pool.
 */
export const pickInterviewSession = async ({ difficulty, targetCompany, count = 2, userId } = {}) => {
    try {
        let excludeQuestionIds = [];
        if (userId) {
            const completed = await QuestionStatus.find({ user: userId, isCompleted: true }).select("questionId").lean();
            excludeQuestionIds = completed.map(s => s.questionId);
        }

        const companyQuery = targetCompany ? { "companies.name": { $regex: new RegExp(targetCompany, "i") } } : {};
        let questions = [];

        if (difficulty === "mixed") {
            const medCandidates = await pickWeightedCandidates({
                query: { ...companyQuery, difficulty: "Medium" },
                count: 1,
                targetCompany,
                excludeQuestionIds
            });
            const med = medCandidates[0];
            if (med) questions.push(med);
            const hardCandidates = await pickWeightedCandidates({
                query: { ...companyQuery, difficulty: "Hard" },
                count: 1,
                targetCompany,
                excludeQuestionIds: [...excludeQuestionIds, ...questions.map(q => q.questionId)],
                topicDiversityFrom: questions
            });
            if (hardCandidates[0]) questions.push(hardCandidates[0]);
        } else {
            let diffQuery = { $in: ["Medium", "Hard"] };
            if (difficulty && typeof difficulty === "string" && ["Easy", "Medium", "Hard"].includes(difficulty)) {
                diffQuery = difficulty;
            } else if (difficulty && typeof difficulty === "object") {
                diffQuery = difficulty;
            }
            questions = await pickWeightedCandidates({
                query: { ...companyQuery, difficulty: diffQuery },
                count,
                targetCompany,
                excludeQuestionIds
            });
        }

        if (questions.length >= count) return questions;

        const needed = count - questions.length;
        const existingIds = questions.map(q => q.questionId);
        const globalQuery = {
            questionId: { $nin: existingIds },
            difficulty: { $in: ["Medium", "Hard"] }
        };
        const fillers = await pickRandomQuestions({ query: globalQuery, count: needed });
        questions = [...questions, ...fillers];
        if (questions.length >= count) return questions;

        const stillNeeded = count - questions.length;
        const lastIds = questions.map(q => q.questionId);
        const lastResort = await pickRandomQuestions({
            query: { questionId: { $nin: lastIds } },
            count: stillNeeded
        });
        return [...questions, ...lastResort];
    } catch (error) {
        console.error("Error picking interview session:", error);
        throw error;
    }
};
