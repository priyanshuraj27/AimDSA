
import { Question } from "../models/question.models.js";
import { pickQuestion, pickInterviewSession } from "./questionPicker.service.js";
import { ApiError } from "../utils/ApiError.js";

/**
 * Service to fetch a question description or session.
 */
export const fetchQuestionDescription = async ({ questionId, difficulty, targetCompany, interviewMode = false, count = 2 }) => {
    try {
        console.log(`[DescriptionService] Fetching: questionId=${questionId}, diff=${difficulty}, co=${targetCompany}, mode=${interviewMode}, count=${count}`);
        
        if (interviewMode) {
             console.log(`[DescriptionService] Fetching interview session (${count} questions)...`);
             const sessionQuestions = await pickInterviewSession({ difficulty, targetCompany, count });
             
             // Fetch full details for the picked questions
             const fullQuestions = await Promise.all(
                 sessionQuestions.map(q => Question.findById(q._id).select("-companies -createdAt -updatedAt -__v"))
             );
             
             return {
                 questions: fullQuestions,
                 source: 'database_session'
             };
        }

        let question;

        if (questionId) {
            question = await Question.findOne({ questionId }).select("-companies -createdAt -updatedAt -__v");
            if (!question) {
                console.error(`[DescriptionService] Question not found for ID: ${questionId}`);
                throw new ApiError(404, "Question not found");
            }
        } else {
            // Pick a random question based on filters
            const picked = await pickQuestion({ difficulty, targetCompany });
            question = await Question.findById(picked._id).select("-companies -createdAt -updatedAt -__v");
        }

        return {
            question,
            source: 'database'
        };

    } catch (error) {
        throw new ApiError(500, error.message || "Failed to fetch question description");
    }
};
