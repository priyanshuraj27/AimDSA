import { Router } from "express";
import { addInterview, getInterviews } from "../controllers/interview.controllers.js";
import { verifyJWT } from "../middlewares/auth.middleware.js";

const router = Router();

// All routes require authentication
router.use(verifyJWT);

router.route("/").post(addInterview).get(getInterviews);

export default router;
