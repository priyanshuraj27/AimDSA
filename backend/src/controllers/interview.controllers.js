import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { Interview } from "../models/interview.models.js";

// Add a new interview result
const addInterview = asyncHandler(async (req, res) => {
    const { company, questionsSolved, totalQuestions, score: clientScore, outcome: clientOutcome, timeElapsed, questions: questionsSnapshot } = req.body;
    const userId = req.user._id;

    if (!company) {
        throw new ApiError(400, "Company name is required");
    }

    if (questionsSolved === undefined || totalQuestions === undefined) {
        throw new ApiError(400, "Solved and total question counts are required");
    }

    // Use client score/outcome if valid, else compute
    let score = clientScore;
    let outcome = clientOutcome;
    if (score === undefined || outcome === undefined) {
        score = 0;
        if (questionsSolved >= totalQuestions && totalQuestions > 0) {
            score = 10;
        } else if (questionsSolved > 0) {
            score = 5;
        }
        outcome = score === 10 ? "OFFERED" : "REJECTED";
    }

    const interview = await Interview.create({
        user: userId,
        company,
        questionsSolved,
        totalQuestions,
        score,
        outcome,
        timeElapsed: typeof timeElapsed === "number" ? timeElapsed : 0,
        questions: Array.isArray(questionsSnapshot) ? questionsSnapshot : []
    });

    return res.status(201).json(
        new ApiResponse(201, "Interview result saved successfully", interview)
    );
});

// Get user's interview history
const getInterviews = asyncHandler(async (req, res) => {
    const userId = req.user._id;

    const interviews = await Interview.find({ user: userId })
        .sort({ date: -1 })
        .lean();

    return res.status(200).json(
        new ApiResponse(200, "Interview history fetched successfully", interviews)
    );
});

// Get a single interview by ID (must belong to the logged-in user)
const getInterviewById = asyncHandler(async (req, res) => {
    const { id } = req.params;
    const userId = req.user._id;

    const interview = await Interview.findOne({ _id: id, user: userId }).lean();
    if (!interview) {
        throw new ApiError(404, "Interview not found");
    }

    return res.status(200).json(
        new ApiResponse(200, "Interview fetched successfully", interview)
    );
});

// Update an existing interview (must belong to the logged-in user)
const updateInterview = asyncHandler(async (req, res) => {
    const { id } = req.params;
    const { company, questionsSolved, totalQuestions, score, outcome, timeElapsed, questions: questionsSnapshot } = req.body;
    const userId = req.user._id;

    const interview = await Interview.findOne({ _id: id, user: userId });
    if (!interview) {
        throw new ApiError(404, "Interview not found");
    }

    if (questionsSolved !== undefined) interview.questionsSolved = questionsSolved;
    if (totalQuestions !== undefined) interview.totalQuestions = totalQuestions;
    if (score !== undefined) interview.score = score;
    if (outcome !== undefined) interview.outcome = outcome;
    if (timeElapsed !== undefined) interview.timeElapsed = timeElapsed;
    if (Array.isArray(questionsSnapshot)) interview.questions = questionsSnapshot;
    if (company !== undefined) interview.company = company;

    await interview.save();

    return res.status(200).json(
        new ApiResponse(200, "Interview updated successfully", interview)
    );
});

export {
    addInterview,
    getInterviews,
    getInterviewById,
    updateInterview
};
