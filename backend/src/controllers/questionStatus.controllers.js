import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { QuestionStatus } from "../models/questionStatus.models.js";
import { Question } from "../models/question.models.js";
import SHEETS from "../data/sheetsData.js";

// Toggle question completion status
const toggleQuestionStatus = asyncHandler(async (req, res) => {
    const { questionId, company } = req.body;
    const userId = req.user._id;

    if (!questionId || !company) {
        throw new ApiError(400, "Question ID and company are required");
    }

    // Verify question exists? (Optional for sheet/static questions)
    const question = await Question.findOne({ 
        questionId, 
        'companies.name': company.toLowerCase() 
    });
    
    // If not found and not a special case 'sheet', we might still want to allow it 
    // but without the 'question' ObjectId link.
    const query = { user: userId, questionId };
    
    const status = await QuestionStatus.findOneAndUpdate(
        query,
        [
            { 
               $set: { 
                   isCompleted: { 
                       $cond: { 
                           if: { $eq: ["$isCompleted", true] }, 
                           then: false, 
                           else: true 
                       } 
                   },
                   user: userId,
                   questionId: questionId,
                   // Only set question ObjectId if it exists
                   ...(question ? { question: question._id } : {})
                } 
            }
        ],
        { upsert: true, new: true, setDefaultsOnInsert: true }
    );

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
            questionId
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

    // Fetch all statuses for the user (since status is now company-agnostic)
    const statuses = await QuestionStatus.find({
        user: userId,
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

    // Get all completed question IDs for this user
    const completedStatuses = await QuestionStatus.find({
        user: userId,
        isCompleted: true
    }).select('questionId');
    
    const completedQuestionIds = completedStatuses.map(s => s.questionId);

    // Get all questions for this company that match the completed IDs
    const completedQuestions = await Question.find({
        questionId: { $in: completedQuestionIds },
        'companies.name': company.toLowerCase()
    }).select('difficulty');

    const stats = {
        total: completedQuestions.length,
        easy: 0,
        medium: 0,
        hard: 0
    };

    completedQuestions.forEach(q => {
        const difficulty = q.difficulty.toLowerCase();
        if (difficulty === 'easy') stats.easy++;
        else if (difficulty === 'medium') stats.medium++;
        else if (difficulty === 'hard') stats.hard++;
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

    // Get completed question IDs (Universal - no company filter)
    const completedStatuses = await QuestionStatus.find({
        user: userId,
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

// Get recent activity log
const getActivityLog = asyncHandler(async (req, res) => {
    const userId = req.user._id;

    const statuses = await QuestionStatus.find({
        user: userId,
        isCompleted: true
    })
    .sort({ updatedAt: -1 })
    .limit(10)
    .populate('question', 'title difficulty companies')
    .lean();

    const getSlug = (url) => {
        if (!url) return null;
        const match = url.match(/problems\/([^/]+)/);
        return match ? match[1] : null;
    };

    const activity = statuses.map(status => {
        let questionData = {
            title: 'Unknown Question',
            difficulty: 'Medium',
            company: 'DSA',
            difficultyClass: 'text-amber-500 border-amber-500/20'
        };

        if (status.question) {
            questionData.title = status.question.title;
            questionData.difficulty = status.question.difficulty;
            questionData.company = status.question.companies?.[0]?.name?.toUpperCase() || 'DSA';
        } else {
            // Sheet question fallback - search in SHEETS
            for (const sheet of SHEETS) {
                const q = sheet.questions.find(sq => {
                    const slug = getSlug(sq.url);
                    return slug === status.questionId || sq.title === status.questionId;
                });
                if (q) {
                    questionData.title = q.title;
                    questionData.difficulty = q.difficulty;
                    questionData.company = sheet.name;
                    break;
                }
            }
        }

        // Difficulty class mapping
        if (questionData.difficulty === 'Easy') {
            questionData.difficultyClass = 'text-emerald-500 border-emerald-500/20';
        } else if (questionData.difficulty === 'Hard') {
            questionData.difficultyClass = 'text-rose-500 border-rose-500/20';
        } else {
            questionData.difficultyClass = 'text-amber-500 border-amber-500/20';
        }

        return {
            id: status._id,
            question: questionData.title,
            plan: questionData.company, // Plan column shows context
            difficulty: questionData.difficulty,
            difficultyClass: questionData.difficultyClass,
            company: questionData.company,
            completedAt: status.updatedAt
        };
    });

    return res.status(200).json(
        new ApiResponse(200, "Activity log fetched successfully", activity)
    );
});

export {
    toggleQuestionStatus,
    updateQuestionNotes,
    getUserQuestionStatuses,
    getCompletionStats,
    getOverallStats,
    getRandomIncompleteQuestion,
    getActivityLog
};
