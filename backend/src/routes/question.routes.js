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

const router = Router();

// Public routes
router.route("/companies").get(getAllCompanies);
router.route("/companies/trending").get(getTrendingCompanies);
router.route("/company/:company").get(getQuestionsByCompany);
router.route("/:questionId").get(getQuestionById);

// Admin routes (TODO: add admin middleware)
router.route("/").post(createQuestion);
router.route("/bulk").post(bulkCreateQuestions);
router.route("/:id").patch(updateQuestion).delete(deleteQuestion);

export default router;
