import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { Interview } from "../models/interview.models.js";

// Add a new interview result
const addInterview = asyncHandler(async (req, res) => {
    const { company, questionsSolved, totalQuestions } = req.body;
    const userId = req.user._id;

    if (!company) {
        throw new ApiError(400, "Company name is required");
    }

    if (questionsSolved === undefined || totalQuestions === undefined) {
        throw new ApiError(400, "Solved and total question counts are required");
    }

    // Scoring logic: 2/2 = 10, 1/2 = 5, 0/2 = 0
    let score = 0;
    if (questionsSolved >= totalQuestions && totalQuestions > 0) {
        score = 10;
    } else if (questionsSolved > 0) {
        score = 5;
    }

    // Outcome logic: Only Offered if 10/10
    const outcome = score === 10 ? "OFFERED" : "REJECTED";

    const interview = await Interview.create({
        user: userId,
        company,
        questionsSolved,
        totalQuestions,
        score,
        outcome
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

export {
    addInterview,
    getInterviews
};
