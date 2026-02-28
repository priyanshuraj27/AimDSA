import { Router } from "express";
import {
    getQuestionsByCompany,
    getQuestionById,
    createQuestion,
    updateQuestion,
    deleteQuestion,
    getAllCompanies,
    getTrendingCompanies,
    bulkCreateQuestions
} from "../controllers/question.controllers.js";
import { getQuestionDescription } from "../controllers/questionDescription.controller.js";
import { optionalVerifyJWT } from "../middlewares/auth.middleware.js";

const router = Router();

// Description: optional auth so we can exclude user's completed questions in interview mode
router.route("/description").get(optionalVerifyJWT, getQuestionDescription); // Add this BEFORE :questionId to avoid conflict if :questionId is generic, otherwise order matters
router.route("/companies").get(getAllCompanies);
router.route("/companies/trending").get(getTrendingCompanies);
router.route("/company/:company").get(getQuestionsByCompany);
router.route("/:questionId").get(getQuestionById);

// Admin routes (TODO: add admin middleware)
router.route("/").post(createQuestion);
router.route("/bulk").post(bulkCreateQuestions);
router.route("/:id").patch(updateQuestion).delete(deleteQuestion);

export default router;
