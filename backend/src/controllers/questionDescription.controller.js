
import { fetchQuestionDescription } from "../services/questionDescription.service.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { ApiError } from "../utils/ApiError.js";

/**
 * Controller to get question description
 */
export const getQuestionDescription = async (req, res) => {
    try {
        const { questionId, difficulty, targetCompany } = req.query; // or req.body depending on POST/GET
        console.log(`[DescriptionController] Request received. Query:`, req.query);

        const result = await fetchQuestionDescription({ 
            questionId, 
            difficulty, 
            targetCompany 
        });

        return res.status(200).json(
            new ApiResponse(200, "Question description fetched successfully", result)
        );

    } catch (error) {
        // Handle ApiError specifically or pass to global handler
        if (error instanceof ApiError) {
             return res.status(error.statusCode).json(
                new ApiResponse(error.statusCode, error.message, null)
             );
        }
        return res.status(500).json(
            new ApiResponse(500, error.message || "Internal Server Error", null)
        );
    }
};
