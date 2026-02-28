import { Router } from "express";
import { addInterview, getInterviews, getInterviewById, updateInterview } from "../controllers/interview.controllers.js";
import { verifyJWT } from "../middlewares/auth.middleware.js";

const router = Router();

// All routes require authentication
router.use(verifyJWT);

router.get("/:id", getInterviewById);
router.patch("/:id", updateInterview);
router.route("/").post(addInterview).get(getInterviews);

export default router;
