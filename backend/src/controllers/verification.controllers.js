import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { User } from "../models/user.models.js";
import { verifyProblemSolved, getUserBio } from "../services/leetcodeService.js";

/**
 * Fetches LeetCode user profile
 */
const getUserProfile = asyncHandler(async (req, res) => {
    const { username } = req.query;

    if (!username) {
        throw new ApiError(400, "Username is required");
    }

    const result = await getUserBio(username);

    if (!result.success) {
        throw new ApiError(404, result.error || "Failed to fetch user profile from LeetCode");
    }

    return res.status(200).json(
        new ApiResponse(200, "User profile fetched successfully", result.profile)
    );
});

/**
 * Verifies if a user actually completed a question on LeetCode
 * Checks the last 2 submissions on LeetCode to see if the problem was attempted
 */
const verifyQuestionCompletion = asyncHandler(async (req, res) => {
    const { titleSlug, username } = req.body;
    const userId = req.user._id;

    if (!titleSlug) {
        throw new ApiError(400, "Problem titleSlug is required");
    }

    let leetcodeUsername = username; // Use provided username if available

    // If no username provided, fetch from database
    if (!leetcodeUsername) {
        const user = await User.findById(userId).select('leetcodeUsername');
        if (!user || !user.leetcodeUsername) {
            throw new ApiError(400, "LeetCode username not found. Please add your LeetCode username to your profile.");
        }
        leetcodeUsername = user.leetcodeUsername;
    }

    // Verify the problem was solved
    const verificationResult = await verifyProblemSolved(leetcodeUsername, titleSlug, 2);

    if (!verificationResult.success) {
        // LeetCode API error or user not found
        throw new ApiError(500, verificationResult.error || "Failed to verify submission on LeetCode");
    }

    if (!verificationResult.verified) {
        return res.status(200).json(
            new ApiResponse(200, "Verification failed", {
                verified: false,
                message: "Could not find this problem in your last 2 submissions. Please ensure you have submitted a solution on LeetCode.",
                submissions: verificationResult.submissions
            })
        );
    }

    // Verification successful
    return res.status(200).json(
        new ApiResponse(200, "Question completion verified successfully", {
            verified: true,
            message: "Congratulations! Your submission was verified.",
            submissions: verificationResult.submissions
        })
    );
});

export {
    verifyQuestionCompletion,
    getUserProfile
};
