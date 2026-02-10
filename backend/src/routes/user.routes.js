import { Router } from "express";
import {
  changeCurrentPassword,
  getCurrentUser,
  loginUser,
  logoutUser,
  refreshAccessToken,
  registerUser,
  updateAccountDetails,
  sendVerificationEmail,
  verifyEmailAndCreateUser,
  resendActivationCode,
  clerkLogin,
  forgotPassword,
  resetPassword,
  updateLeetCodeUsername,
  getUserByEmail
} from "../controllers/user.controllers.js";
import { verifyJWT } from "../middlewares/auth.middleware.js";

const userRouter = Router();

// Public routes
// Post to /register sends OTP and returns activation token. User NOT created yet.
userRouter.route("/register").post(registerUser);
userRouter.route("/login").post(loginUser);
userRouter.route("/refresh-token").post(refreshAccessToken);
userRouter.route("/send-otp").post(sendVerificationEmail); // For generic OTP sending

// Post to /verify-otp with token creates the user.
userRouter.route("/verify-otp").post( verifyEmailAndCreateUser);
userRouter.route("/resend-activation").post(resendActivationCode);
userRouter.route("/clerk-login").post(clerkLogin);
userRouter.route("/forgot-password").post(forgotPassword);
userRouter.route("/reset-password").post(resetPassword);
userRouter.route("/get-by-email").post(getUserByEmail);

// Secured routes - User needs to be logged in
userRouter.route("/logout").post(verifyJWT, logoutUser);
userRouter.route("/change-password").post(verifyJWT, changeCurrentPassword);
userRouter.route("/current-user").get(verifyJWT, getCurrentUser);
userRouter.route("/update-account").patch(verifyJWT, updateAccountDetails);
userRouter.route("/leetcode-username").patch(verifyJWT, updateLeetCodeUsername);

export default userRouter;
