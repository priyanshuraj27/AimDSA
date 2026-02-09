
import { Question } from "../models/question.models.js";
import { pickQuestion } from "./questionPicker.service.js";
import { ApiError } from "../utils/ApiError.js";

/**
 * Service to fetch a question description.
 * Now strictly fetches from DB without AI generation.
 */
export const fetchQuestionDescription = async ({ questionId, difficulty, targetCompany }) => {
    try {
        console.log(`[DescriptionService] Fetching for: questionId=${questionId}, difficulty=${difficulty}, company=${targetCompany}`);
        let question;

        if (questionId) {
            question = await Question.findOne({ questionId }).select("-companies -createdAt -updatedAt -__v");
            if (!question) {
                console.error(`[DescriptionService] Question not found for ID: ${questionId}`);
                throw new ApiError(404, "Question not found");
            }
            console.log(`[DescriptionService] Found question by ID: ${question.title}`);
        } else {
            // Pick a random question based on filters
            console.log(`[DescriptionService] Picking random question...`);
            const picked = await pickQuestion({ difficulty, targetCompany });
            question = await Question.findById(picked._id).select("-companies -createdAt -updatedAt -__v");
            console.log(`[DescriptionService] Picked question: ${question.title}`);
        }

        return {
            question,
            source: 'database'
        };

    } catch (error) {
        throw new ApiError(500, error.message || "Failed to fetch question description");
    }
};
