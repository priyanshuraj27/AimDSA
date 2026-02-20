import { Router } from "express";
import {
    toggleQuestionStatus,
    updateQuestionNotes,
    getUserQuestionStatuses,
    getCompletionStats,
    getOverallStats,
    getRandomIncompleteQuestion,
    getActivityLog
} from "../controllers/questionStatus.controllers.js";
import { verifyJWT } from "../middlewares/auth.middleware.js";

const router = Router();

// All routes require authentication
router.use(verifyJWT);

router.route("/toggle").post(toggleQuestionStatus);
router.route("/notes").patch(updateQuestionNotes);
router.route("/company/:company").get(getUserQuestionStatuses);
router.route("/stats/:company").get(getCompletionStats);
router.route("/stats").get(getOverallStats);
router.route("/random").get(getRandomIncompleteQuestion);
router.route("/activity").get(getActivityLog);

export default router;
