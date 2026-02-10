import { Router } from "express";
import { verifyQuestionCompletion, getUserProfile } from "../controllers/verification.controllers.js";
import { verifyJWT } from "../middlewares/auth.middleware.js";

const verificationRouter = Router();

// Public routes (no auth required)
verificationRouter.route("/profile").get(getUserProfile);

// Protected routes (auth required)
verificationRouter.route("/verify").post(verifyJWT, verifyQuestionCompletion);

export default verificationRouter;
