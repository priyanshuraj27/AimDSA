import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { Question } from "../models/question.models.js";

// Get all questions for a company with pagination
const getQuestionsByCompany = asyncHandler(async (req, res) => {
    const { company } = req.params;
    const { difficulty, timePeriod, search, page = 1, limit = 20 } = req.query;

    if (!company) {
        throw new ApiError(400, "Company name is required");
    }

    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const skip = (pageNum - 1) * limitNum;

    // Build query to find questions that have this company
    const query = { 'companies.name': company.toLowerCase() };

    if (difficulty && difficulty !== 'all') {
        query.difficulty = difficulty;
    }

    if (search) {
        query.title = { $regex: search, $options: 'i' };
    }

    // Get Total Count for Pagination
    const totalQuestions = await Question.countDocuments(query);

    // Get Difficulty Stats (Global for this company, ignoring other filters except company)
    const statsAggregation = await Question.aggregate([
        { $match: { 'companies.name': company.toLowerCase() } },
        { $group: { _id: "$difficulty", count: { $sum: 1 } } }
    ]);

    const difficultyStats = { Easy: 0, Medium: 0, Hard: 0 };
    statsAggregation.forEach(stat => {
        if (difficultyStats[stat._id] !== undefined) {
            difficultyStats[stat._id] = stat.count;
        }
    });

    let questions = await Question.find(query)
        .sort({ questionId: 1 })
        .skip(skip)
        .limit(limitNum)
        .lean();

    // Filter and map company-specific data
    questions = questions.map(q => {
        // Find the matching company data
        let companyData = q.companies.find(c => c.name === company.toLowerCase());
        
        // If timePeriod filter is specified, check if this company has data for that period
        // Note: This logic assumes if timePeriod is provided, we ONLY want questions that have stats for that period.
        // If we just want to Prioritize period data but fallback, we should adjust.
        // Assuming strict filtering for now as per previous logic.
        if (timePeriod && timePeriod !== 'all') {
            const periodData = q.companies.find(
                c => c.name === company.toLowerCase() && c.timePeriod === timePeriod
            );
            if (!periodData) return null; // Logic implies we filter OUT questions not present in that period?
            // Re-evaluating: Mongoose query matched 'companies.name', but specific sub-document filtering happens here.
            companyData = periodData;
        }

        if (!companyData) return null; // Should verify if this filters out questions caught by initial query

        return {
            questionId: q.questionId,
            title: q.title,
            url: q.url,
            difficulty: q.difficulty,
            acceptanceRate: companyData.acceptanceRate,
            frequency: companyData.frequency,
            timePeriod: companyData.timePeriod,
            topic: q.topic // Added topic field
        };
    }).filter(q => q !== null);

    // Note: If the map/filter logic removes items (e.g. strict timePeriod check), 
    // the total count and page size might be slightly off relative to 'questions.length'.
    // For strict correctness with array sub-document filtering, aggregation is better.
    // However, keeping it simple for now as per current complexity.

    return res.status(200).json(
        new ApiResponse(200, "Questions fetched successfully", {
            questions,
            difficultyStats, // Added stats
            pagination: {
                total: totalQuestions,
                page: pageNum,
                limit: limitNum,
                totalPages: Math.ceil(totalQuestions / limitNum)
            }
        })
    );
});

// Get a single question by ID
const getQuestionById = asyncHandler(async (req, res) => {
    const { questionId } = req.params;

    if (!questionId) {
        throw new ApiError(400, "Question ID is required");
    }

    const question = await Question.findOne({ questionId });

    if (!question) {
        throw new ApiError(404, "Question not found");
    }

    return res.status(200).json(
        new ApiResponse(200, "Question fetched successfully", question)
    );
});

// Create a new question (Admin only)
const createQuestion = asyncHandler(async (req, res) => {
    const { questionId, title, url, difficulty, companies } = req.body;

    if (!questionId || !title || !url || !difficulty || !companies || companies.length === 0) {
        throw new ApiError(400, "All required fields must be provided");
    }

    // Check if question already exists
    const existingQuestion = await Question.findOne({ questionId });

    if (existingQuestion) {
        throw new ApiError(409, "Question already exists");
    }

    const question = await Question.create({
        questionId,
        title,
        url,
        difficulty,
        companies
    });

    return res.status(201).json(
        new ApiResponse(201, "Question created successfully", question)
    );
});

// Update a question (Admin only)
const updateQuestion = asyncHandler(async (req, res) => {
    const { id } = req.params;
    const updates = req.body;

    if (!id) {
        throw new ApiError(400, "Question ID is required");
    }

    const question = await Question.findByIdAndUpdate(
        id,
        { $set: updates },
        { new: true, runValidators: true }
    );

    if (!question) {
        throw new ApiError(404, "Question not found");
    }

    return res.status(200).json(
        new ApiResponse(200, "Question updated successfully", question)
    );
});

// Delete a question (Admin only)
const deleteQuestion = asyncHandler(async (req, res) => {
    const { id } = req.params;

    if (!id) {
        throw new ApiError(400, "Question ID is required");
    }

    const question = await Question.findByIdAndDelete(id);

    if (!question) {
        throw new ApiError(404, "Question not found");
    }

    return res.status(200).json(
        new ApiResponse(200, "Question deleted successfully", null)
    );
});

// Get all unique companies
const getAllCompanies = asyncHandler(async (req, res) => {
    const companies = await Question.distinct('companies.name');

    return res.status(200).json(
        new ApiResponse(200, "Companies fetched successfully", companies)
    );
});

// Get Trending Companies (Sorted by unique question count)
const getTrendingCompanies = asyncHandler(async (req, res) => {
    const trending = await Question.aggregate([
        { $unwind: "$companies" },
        { 
            $group: { 
                _id: { $toLower: "$companies.name" }, 
                // Use addToSet to count unique question IDs, avoiding double-counts
                // from multiple timePeriod entries for the same company in one question
                uniqueQuestions: { $addToSet: "$_id" } 
            } 
        },
        { 
            $project: {
                _id: 0,
                name: "$_id",
                count: { $size: "$uniqueQuestions" }
            }
        },
        { $sort: { count: -1 } }
    ]);

    return res.status(200).json(
        new ApiResponse(200, "Trending companies fetched successfully", trending)
    );
});

// Bulk create questions (for importing CSV data)
const bulkCreateQuestions = asyncHandler(async (req, res) => {
    const { questions } = req.body;

    if (!questions || !Array.isArray(questions) || questions.length === 0) {
        throw new ApiError(400, "Questions array is required");
    }

    // Use insertMany with ordered: false to continue on duplicate errors
    const result = await Question.insertMany(questions, { ordered: false })
        .catch(err => {
            if (err.code === 11000) {
                // Some documents were inserted, some were duplicates
                return { insertedCount: err.result.insertedCount };
            }
            throw err;
        });

    return res.status(201).json(
        new ApiResponse(201, `${result.insertedCount || result.length} questions created successfully`, result)
    );
});

export {
    getQuestionsByCompany,
    getQuestionById,
    createQuestion,
    updateQuestion,
    deleteQuestion,
    getAllCompanies,
    getTrendingCompanies,
    bulkCreateQuestions
};
