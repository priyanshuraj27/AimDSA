import { Router } from 'express';
import { getQuestionForInterview } from '../controllers/questionPicker.controller.js';
import { verifyJWT } from '../middlewares/auth.middleware.js'; // Assuming you want auth

const router = Router();

// Route to pick a question
// Endpoint: /api/v1/picker/pick
// Method: POST
// Body: { "difficulty": "Medium", "targetCompany": "Google" }
router.route("/pick").post(getQuestionForInterview);

export default router;
