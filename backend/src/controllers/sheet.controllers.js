import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { ApiError } from "../utils/ApiError.js";
import SHEETS from "../data/sheetsData.js";
import { QuestionStatus } from "../models/questionStatus.models.js";
import mongoose from "mongoose";

// GET /sheets - return metadata only (no questions array)
const getAllSheets = asyncHandler(async (req, res) => {
    const metadata = SHEETS.map(({ questions, ...rest }) => ({
        ...rest,
        questionCount: questions.length  // always accurate from actual data
    }));
    return res.status(200).json(new ApiResponse(200, "Sheets fetched successfully", metadata));
});

// GET /sheets/:sheetId - return full sheet + optional user completion status
const getSheetById = asyncHandler(async (req, res) => {
    const { sheetId } = req.params;
    const sheet = SHEETS.find(s => s.id === sheetId);

    if (!sheet) throw new ApiError(404, "Sheet not found");

    let completedTitles = new Set();

    // If user is authenticated, fetch their completed questions
    if (req.user) {
        const statuses = await QuestionStatus.find({
            user: req.user._id,
            isCompleted: true
        }).lean();
        statuses.forEach(s => completedTitles.add(s.questionId));
    }

    const getSlug = (url) => {
        if (!url) return null;
        const match = url.match(/problems\/([^/]+)/);
        return match ? match[1] : null;
    };

    const questions = sheet.questions.map((q, idx) => {
        const slug = getSlug(q.url);
        return {
            ...q,
            id: slug || `${sheetId}-${idx}`,
            isCompleted: slug ? completedTitles.has(slug) : completedTitles.has(q.title)
        };
    });

    return res.status(200).json(new ApiResponse(200, "Sheet fetched successfully", {
        id: sheet.id,
        name: sheet.name,
        description: sheet.description,
        icon: sheet.icon,
        color: sheet.color,
        difficulty: sheet.difficulty,
        questions
    }));
});

// GET /sheets/user-progress - return all sheets with user's specific progress
const getSheetsProgress = asyncHandler(async (req, res) => {
    const userId = req.user._id;

    // Fetch all completed questions for this user
    const statuses = await QuestionStatus.find({
        user: userId,
        isCompleted: true
    }).lean();

    const completedIds = new Set(statuses.map(s => s.questionId));

    const getSlug = (url) => {
        if (!url) return null;
        const match = url.match(/problems\/([^/]+)/);
        return match ? match[1] : null;
    };

    const sheetsWithProgress = SHEETS.map(sheet => {
        let completedInSheet = 0;
        sheet.questions.forEach(q => {
            const slug = getSlug(q.url);
            if (slug && completedIds.has(slug)) {
                completedInSheet++;
            } else if (!slug && completedIds.has(q.title)) {
                completedInSheet++;
            }
        });

        return {
            id: sheet.id,
            name: sheet.name,
            description: sheet.description,
            color: sheet.color,
            difficulty: sheet.difficulty,
            totalQuestions: sheet.questions.length,
            completedQuestions: completedInSheet,
            progress: sheet.questions.length > 0 ? Math.round((completedInSheet / sheet.questions.length) * 100) : 0
        };
    }).filter(sheet => sheet.completedQuestions > 0); // Only return sheets with some progress

    return res.status(200).json(new ApiResponse(200, "User sheets progress fetched successfully", sheetsWithProgress));
});

export { getAllSheets, getSheetById, getSheetsProgress };
