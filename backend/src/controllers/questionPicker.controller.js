import { pickQuestion } from "../services/questionPicker.service.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";

const getQuestionForInterview = asyncHandler(async (req, res) => {
    const { difficulty, targetCompany } = req.body;

    // Optional: Validate inputs here if needed, 
    // but the service handles defaults comfortably.

    const question = await pickQuestion({ difficulty, targetCompany });

    if (!question) {
        throw new ApiError(404, "No suitable question found for the given criteria.");
    }

    return res.status(200).json(
        new ApiResponse(200, question, "Question picked successfully")
    );
});

export {
    getQuestionForInterview
};
