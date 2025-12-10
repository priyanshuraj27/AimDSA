import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { QuestionStatus } from "../models/questionStatus.models.js";
import { Question } from "../models/question.models.js";

// Toggle question completion status
const toggleQuestionStatus = asyncHandler(async (req, res) => {
    const { questionId, company } = req.body;
    const userId = req.user._id;

    if (!questionId || !company) {
        throw new ApiError(400, "Question ID and company are required");
    }

    // Verify question exists and has this company
    const question = await Question.findOne({ 
        questionId, 
        'companies.name': company.toLowerCase() 
    });
    
    if (!question) {
        throw new ApiError(404, "Question not found for this company");
    }

    // Find existing status
    let status = await QuestionStatus.findOne({
        user: userId,
        questionId,
        company: company.toLowerCase()
    });

    if (status) {
        // Toggle existing status
        status.isCompleted = !status.isCompleted;
        await status.save();
    } else {
        // Create new status as completed
        status = await QuestionStatus.create({
            user: userId,
            question: question._id,
            questionId,
            company: company.toLowerCase(),
            isCompleted: true
        });
    }

    return res.status(200).json(
        new ApiResponse(200, "Question status updated successfully", status)
    );
});

// Update question notes
const updateQuestionNotes = asyncHandler(async (req, res) => {
    const { questionId, company, notes } = req.body;
    const userId = req.user._id;

    if (!questionId || !company) {
        throw new ApiError(400, "Question ID and company are required");
    }

    const status = await QuestionStatus.findOneAndUpdate(
        {
            user: userId,
            questionId,
            company: company.toLowerCase()
        },
        { $set: { notes } },
        { new: true, upsert: true }
    );

    return res.status(200).json(
        new ApiResponse(200, "Notes updated successfully", status)
    );
});

// Get user's question statuses for a company
const getUserQuestionStatuses = asyncHandler(async (req, res) => {
    const { company } = req.params;
    const userId = req.user._id;

    if (!company) {
        throw new ApiError(400, "Company name is required");
    }

    const statuses = await QuestionStatus.find({
        user: userId,
        company: company.toLowerCase(),
        isCompleted: true
    }).select('questionId isCompleted completedAt notes');

    // Convert to object for easier lookup
    const statusMap = {};
    statuses.forEach(status => {
        statusMap[status.questionId] = {
            isCompleted: status.isCompleted,
            completedAt: status.completedAt,
            notes: status.notes
        };
    });

    return res.status(200).json(
        new ApiResponse(200, "User question statuses fetched successfully", statusMap)
    );
});

// Get completion statistics for a company
const getCompletionStats = asyncHandler(async (req, res) => {
    const { company } = req.params;
    const userId = req.user._id;

    if (!company) {
        throw new ApiError(400, "Company name is required");
    }

    // Get all completed questions for this company
    const completedStatuses = await QuestionStatus.find({
        user: userId,
        company: company.toLowerCase(),
        isCompleted: true
    }).populate('question', 'difficulty');

    const stats = {
        total: completedStatuses.length,
        easy: 0,
        medium: 0,
        hard: 0
    };

    completedStatuses.forEach(status => {
        if (status.question) {
            const difficulty = status.question.difficulty.toLowerCase();
            if (difficulty === 'easy') stats.easy++;
            else if (difficulty === 'medium') stats.medium++;
            else if (difficulty === 'hard') stats.hard++;
        }
    });

    return res.status(200).json(
        new ApiResponse(200, "Completion stats fetched successfully", stats)
    );
});

// Get overall user statistics across all companies
const getOverallStats = asyncHandler(async (req, res) => {
    const userId = req.user._id;

    const completedStatuses = await QuestionStatus.find({
        user: userId,
        isCompleted: true
    }).populate('question', 'difficulty company');

    const stats = {
        total: completedStatuses.length,
        easy: 0,
        medium: 0,
        hard: 0,
        companies: {}
    };

    completedStatuses.forEach(status => {
        if (status.question) {
            const difficulty = status.question.difficulty.toLowerCase();
            const company = status.company;

            // Update difficulty counts
            if (difficulty === 'easy') stats.easy++;
            else if (difficulty === 'medium') stats.medium++;
            else if (difficulty === 'hard') stats.hard++;

            // Update company counts
            if (!stats.companies[company]) {
                stats.companies[company] = { total: 0, easy: 0, medium: 0, hard: 0 };
            }
            stats.companies[company].total++;
            stats.companies[company][difficulty]++;
        }
    });

    return res.status(200).json(
        new ApiResponse(200, "Overall stats fetched successfully", stats)
    );
});

// Get a random incomplete question
const getRandomIncompleteQuestion = asyncHandler(async (req, res) => {
    const { company, difficulty, timePeriod } = req.query;
    const userId = req.user._id;

    if (!company) {
        throw new ApiError(400, "Company name is required");
    }

    // Build question query
    const questionQuery = { 'companies.name': company.toLowerCase() };
    if (difficulty && difficulty !== 'all') {
        questionQuery.difficulty = difficulty;
    }

    // Get all questions matching the criteria
    let allQuestions = await Question.find(questionQuery).select('questionId url companies');

    // Filter by time period if specified
    if (timePeriod && timePeriod !== 'all') {
        allQuestions = allQuestions.filter(q => 
            q.companies.some(c => c.name === company.toLowerCase() && c.timePeriod === timePeriod)
        );
    }

    if (allQuestions.length === 0) {
        throw new ApiError(404, "No questions found matching the criteria");
    }

    // Get completed question IDs
    const completedStatuses = await QuestionStatus.find({
        user: userId,
        company: company.toLowerCase(),
        isCompleted: true
    }).select('questionId');

    const completedQuestionIds = new Set(completedStatuses.map(s => s.questionId));

    // Filter out completed questions
    const incompleteQuestions = allQuestions.filter(q => !completedQuestionIds.has(q.questionId));

    if (incompleteQuestions.length === 0) {
        throw new ApiError(404, "All questions in this category are completed!");
    }

    // Pick a random question
    const randomQuestion = incompleteQuestions[Math.floor(Math.random() * incompleteQuestions.length)];

    return res.status(200).json(
        new ApiResponse(200, "Random incomplete question fetched successfully", { questionId: randomQuestion.questionId, url: randomQuestion.url })
    );
});

export {
    toggleQuestionStatus,
    updateQuestionNotes,
    getUserQuestionStatuses,
    getCompletionStats,
    getOverallStats,
    getRandomIncompleteQuestion
};
