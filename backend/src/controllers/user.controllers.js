import {asyncHandler} from "../utils/asyncHandler.js";
import {ApiError} from "../utils/ApiError.js"
import {User} from "../models/user.models.js"
import {ApiResponse} from "../utils/ApiResponse.js"
import jwt from "jsonwebtoken"
import mongoose from "mongoose";
import { Resend } from "resend";
import { sendWelcomeEmail } from "../services/email.service.js";

const generateAccessAndRefreshTokens = async(userId) =>{
    try {
        const user = await User.findById(userId)
        const accessToken = user.generateAccessToken()
        const refreshToken = user.generateRefreshToken()
        
        user.refreshToken = refreshToken
        await user.save({ validateBeforeSave: false })

        return {accessToken, refreshToken}

    } catch (error) {
        console.error("Token generation error:", error);
        throw new ApiError(500, "Something went wrong while generating refresh and access token")
    }
}

const resend = new Resend(process.env.RESEND_API_KEY);

// Server-side pending registration store. Never put OTP or password in JWT (JWT payload is base64-decoded by anyone).
// For multi-instance deploy, use Redis/DB. Key = email -> { fullName, username, password, otp, expiresAt }
const pendingRegistrations = new Map();
const PENDING_EXPIRY_MS = 10 * 60 * 1000; // 10 minutes

const setPendingRegistration = (email, data) => {
  const key = email.toLowerCase().trim();
  pendingRegistrations.set(key, {
    fullName: data.fullName,
    username: data.username,
    password: data.password,
    otp: data.otp,
    expiresAt: Date.now() + PENDING_EXPIRY_MS,
  });
};

const getPendingRegistration = (email) => {
  const key = email.toLowerCase().trim();
  const entry = pendingRegistrations.get(key);
  if (!entry || Date.now() > entry.expiresAt) {
    if (entry) pendingRegistrations.delete(key);
    return null;
  }
  return entry;
};

const getAndConsumePendingRegistration = (email) => {
  const entry = getPendingRegistration(email);
  if (!entry) return null;
  pendingRegistrations.delete(email.toLowerCase().trim());
  return entry;
};

const updatePendingOtp = (email, otp) => {
  const key = email.toLowerCase().trim();
  const entry = pendingRegistrations.get(key);
  if (!entry) return false;
  entry.otp = otp;
  entry.expiresAt = Date.now() + PENDING_EXPIRY_MS;
  return true;
};

const getEmailTemplate = (otp) => {
    return `
        <!DOCTYPE html>
        <html>
        <head>
            <meta charset="utf-8">
            <style>
                body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; line-height: 1.6; color: #1a1a1a; margin: 0; padding: 0; background-color: #f9f9f9; }
                .container { max-width: 600px; margin: 40px auto; background: #ffffff; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 15px rgba(0,0,0,0.05); border: 1px solid #eaeaea; }
                .header { background: #000000; padding: 30px; text-align: center; }
                .header h1 { color: #ffffff; margin: 0; font-size: 24px; letter-spacing: 2px; }
                .content { padding: 40px; text-align: center; }
                .otp-card { background: #f4f4f4; border-radius: 8px; padding: 20px; margin: 30px 0; border: 1px dashed #cccccc; }
                .otp-code { font-size: 36px; font-weight: bold; letter-spacing: 8px; color: #000000; margin: 10px 0; }
                .expiry { color: #666666; font-size: 14px; margin-top: 10px; }
                .footer { padding: 30px; text-align: center; font-size: 13px; color: #888888; background: #fafafa; border-top: 1px solid #eaeaea; }
                .footer a { color: #007bff; text-decoration: none; }
                .security-note { font-size: 12px; color: #999999; margin-top: 20px; padding: 0 20px; }
            </style>
        </head>
        <body>
            <div class="container">
                <div class="header">
                    <h1>AIMDSA</h1>
                </div>
                <div class="content">
                    <h2 style="margin-top: 0;">Verify Your Email</h2>
                    <p>Welcome to AIMDSA! Use the verification code below to complete your registration.</p>
                    
                    <div class="otp-card">
                        <div class="otp-code">${otp}</div>
                        <div class="expiry">Valid for 10 minutes</div>
                    </div>
                    
                    <p>If you didn't request this, you can safely ignore this email.</p>
                </div>
                <div class="footer">
                    <p>&copy; ${new Date().getFullYear()} AIMDSA Team. All rights reserved.</p>
                    <p>Questions? <a href="mailto:support@aimdsa.me">support@aimdsa.me</a></p>
                    <div class="security-note">
                        Never share your verification code with anyone. Our team will never ask for your code.
                    </div>
                </div>
            </div>
        </body>
        </html>
    `;
};

const registerUser = asyncHandler(async (req, res) => {
    const { fullName, email, username, password } = req.body;

    // Validation 
    if (!fullName || !email || !username || !password) {
        throw new ApiError(400, "All fields are required");
    }

    // Checking if user already exists
    const existedUser = await User.findOne({
        $or: [{ email }, { username }]
    });
    
    if (existedUser) {
        throw new ApiError(409, "User with email or username already exists");
    }

    // Store all sensitive data server-side only. JWT payload is not encrypted - anyone can decode it.
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    setPendingRegistration(email, {
        fullName,
        username: username.toLowerCase().trim(),
        password,
        otp,
    });

    try {
        await resend.emails.send({
            from: "AIMDSA <onboarding@aimdsa.me>",
            to: [email],
            subject: "Verify your email",
            html: getEmailTemplate(otp),
        });

        // Minimal JWT: only email + purpose. No OTP, no password, no PII.
        const activationToken = jwt.sign(
            { email: email.toLowerCase().trim(), purpose: "activation" },
            process.env.ACCESS_TOKEN_SECRET,
            { expiresIn: '10m' }
        );

        return res.status(200).json(
            new ApiResponse(200, "Verification code sent to your email", { activationToken })
        );

    } catch (error) {
        console.error("Registration error:", error);
        throw new ApiError(500, "Something went wrong while sending verification email");
    }
});
const loginUser = asyncHandler(async(req,res)=>{
  // fetch the data from the user
  const {identifier, password} = req.body;

  // validate the fields
  if(!identifier || !password){
      throw new ApiError(400, "Username/email and password are required")
  }

  // Convert identifier to lowercase to match schema
  const normalizedIdentifier = identifier.toLowerCase().trim();
  
  const user = await User.findOne({
    $or: [{username: normalizedIdentifier}, {email: normalizedIdentifier}]
  })
  
  if(!user){
      throw new ApiError(404, "User not found")
  }

  // check for password
  const isPasswordValid = await user.isPasswordCorrect(password)
  if(!isPasswordValid){
      throw new ApiError(401, "Invalid password")
  }
  
  // generate access token and refresh token
  const {accessToken, refreshToken} = await generateAccessAndRefreshTokens(user._id)
   const loggedInUser =  await User.findById(user._id).select("-password -refreshToken")
    
   // send cookie
   const options = {
        httpOnly : true,
        secure : true
   }
   return res.status(200).cookie("accessToken",accessToken,options)
    .cookie("refreshToken",refreshToken,options)
    .json(new ApiResponse(200, "User logged in", {
        user : loggedInUser,
        accessToken : accessToken,
        refreshToken : refreshToken
    }))
})
const logoutUser = asyncHandler(async(req,res)=>{
    // remove the refresh token from the database
    // remove the cookie
    await User.findByIdAndUpdate(
        req.user._id,
        {
            $unset : {
                refreshToken : 1
            }
        },
        {
            new : true
        }
    )
    const options = {
        httpOnly : true,
        secure : true
   }
   return res
   .status(200)
   .clearCookie("accessToken",options)
   .clearCookie("refreshToken",options)
   .json(new ApiResponse(200,"User logged out",undefined))
})
const refreshAccessToken = asyncHandler(async (req, res) => {
    const incomingRefreshToken = req.cookies.refreshToken || req.body.refreshToken

    if (!incomingRefreshToken) {
        throw new ApiError(401, "unauthorized request")
    }

    try {
        const decodedToken = jwt.verify(
            incomingRefreshToken,
            process.env.REFRESH_TOKEN_SECRET
        )
    
        const user = await User.findById(decodedToken?._id)
    
        if (!user) {
            throw new ApiError(401, "Invalid refresh token")
        }
    
        if (incomingRefreshToken !== user?.refreshToken) {
            throw new ApiError(401, "Refresh token is expired or used")
            
        }
    
        const options = {
            httpOnly: true,
            secure: true
        }
    
        const {accessToken, newRefreshToken} = await generateAccessAndRefereshTokens(user._id)
    
        return res
        .status(200)
        .cookie("accessToken", accessToken, options)
        .cookie("refreshToken", newRefreshToken, options)
        .json(
            new ApiResponse(
                200, 
                {accessToken, refreshToken: newRefreshToken},
                "Access token refreshed"
            )
        )
    } catch (error) {
        throw new ApiError(401, error?.message || "Invalid refresh token")
    }

})
const changeCurrentPassword = asyncHandler(async(req,res)=>{
    // get current password and username and new password
    // validate the fields
    // check if user exists
    // match the password
    // change the password
    // send response
    const {currentPassword,newPassword} = req.body;
    console.log("current password ",currentPassword);
    console.log("new password",newPassword);
    if(!currentPassword || !newPassword){
        throw new ApiError(400,"Please provide all fields")
    }
    const user = await User.findById(req.user?._id)
    if(!user){
        throw new ApiError(404,"User not found")
    }
    const isPasswordValid = await user.isPasswordCorrect(currentPassword)
    if(!isPasswordValid){
        throw new ApiError(401,"Invalid password")
    }
    user.password = newPassword
    await user.save({validateBeforeSave : false})

    return res.status(200)
    .json(new ApiResponse(200,"Password Changed Succesfully",{}))

})
const getCurrentUser = asyncHandler(async(req,res)=>{
    return res.status(200)
    .json(new ApiResponse(200,"Current User Fetched Successfully",req.user))
})
const updateAccountDetails = asyncHandler(async(req,res)=>{
    const {fullName,email} = req.body
    // console.log("fullName:",fullName);
    // console.log("email:",email);
    if(!fullName && !email){
        throw new ApiError(400,"All fields are required")
    }
    const user =await User.findByIdAndUpdate(
        req.user?._id,
        {
            $set:{
                fullName,
                email
            }
        },
        {new : true}
    ).select("-password")
    return res.status(200)
    .json(new ApiResponse(200,"Account details updated successfully",user))

})


const sendVerificationEmail = asyncHandler(async (req, res) => {
    const { email } = req.body;

    if (!email) {
        throw new ApiError(400, "Email is required");
    }

    // Generate a random 6-digit OTP
    const otp = Math.floor(100000 + Math.random() * 900000).toString();


    try {
        // Save OTP to user in database
        const user = await User.findOne({ email });
        if (!user) {
            throw new ApiError(404, "User not found");
        }

        user.verificationCode = otp;
        user.verificationCodeExpiry = Date.now() + 10 * 60 * 1000; // 10 minutes expiry
        await resend.emails.send({
            from: "AIMDSA <onboarding@aimdsa.me>",
            to: [email],
            subject: "Verify your email",
            html: getEmailTemplate(otp),
        });

        return res.status(200).json(
            new ApiResponse(200, "OTP sent successfully")
        );
    } catch (error) {
        console.error("Email sending failed:", error);
        throw new ApiError(500, "Failed to send verification email");
    }
});

// Completes registration. JWT only has email; OTP and user data come from server-side store.
const verifyEmailAndCreateUser = asyncHandler(async (req, res) => {
    const { otp, activationToken } = req.body;

    if (!otp || !activationToken) {
        throw new ApiError(400, "OTP and Activation Token are required");
    }

    let decoded;
    try {
        decoded = jwt.verify(activationToken, process.env.ACCESS_TOKEN_SECRET);
    } catch (error) {
        throw new ApiError(400, "Invalid or expired activation token");
    }

    if (decoded.purpose !== "activation" || !decoded.email) {
        throw new ApiError(400, "Invalid activation token");
    }

    const email = decoded.email;
    const pending = getAndConsumePendingRegistration(email);
    if (!pending || otp !== pending.otp) {
        throw new ApiError(400, "Invalid or expired verification code");
    }

    const { fullName, username, password } = pending;

    const existingUser = await User.findOne({
        $or: [{ email }, { username }]
    });
    if (existingUser) {
        throw new ApiError(409, "User already exists");
    }

    const user = await User.create({
        fullName,
        email,
        password,
        username,
        isVerified: true
    });

    sendWelcomeEmail(email, fullName).catch((err) => console.error("Welcome email failed:", err?.message));

    // Generate tokens for auto-login
    const {accessToken, refreshToken} = await generateAccessAndRefreshTokens(user._id);
    const createdUser = await User.findById(user._id).select("-password -refreshToken");

    const options = {
        httpOnly: true,
        secure: true
    }

    return res
    .status(201)
    .cookie("accessToken", accessToken, options)
    .cookie("refreshToken", refreshToken, options)
    .json(
        new ApiResponse(201, "Email verified and user created successfully", {
            user: createdUser,
            accessToken,
            refreshToken
        })
    );
});

// Resend OTP. JWT only has email; pending data stays in server store; we only update OTP.
const resendActivationCode = asyncHandler(async (req, res) => {
    const { activationToken } = req.body;

    if (!activationToken) {
        throw new ApiError(400, "Activation Token is required");
    }

    let decoded;
    try {
        decoded = jwt.verify(activationToken, process.env.ACCESS_TOKEN_SECRET);
    } catch (error) {
        throw new ApiError(400, "Session expired. Please sign up again.");
    }

    if (decoded.purpose !== "activation" || !decoded.email) {
        throw new ApiError(400, "Invalid activation token");
    }

    const email = decoded.email;
    const pending = getPendingRegistration(email);
    if (!pending) {
        throw new ApiError(400, "Session expired. Please sign up again.");
    }

    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    updatePendingOtp(email, otp);

    try {
        await resend.emails.send({
            from: "AIMDSA <onboarding@aimdsa.me>",
            to: [email],
            subject: "Verify your email",
            html: getEmailTemplate(otp),
        });

        const newActivationToken = jwt.sign(
            { email, purpose: "activation" },
            process.env.ACCESS_TOKEN_SECRET,
            { expiresIn: '10m' }
        );

        return res.status(200).json(
            new ApiResponse(200, "New verification code sent", { activationToken: newActivationToken })
        );

    } catch (error) {
        console.error("Resend OTP error:", error);
        throw new ApiError(500, "Failed to resend verification code");
    }
});

const clerkLogin = asyncHandler(async (req, res) => {
    const { clerkUserId, email, username, fullName, imageUrl } = req.body;

    if (!clerkUserId || !email) {
        throw new ApiError(400, "Clerk user data is required");
    }

    // Try to find existing user by email
    let user = await User.findOne({ email: email.toLowerCase().trim() });

    if (!user) {
        // Create new user for Clerk authentication
        // Generate a random password since Clerk handles auth
        const randomPassword = Math.random().toString(36).slice(-12) + Math.random().toString(36).slice(-12);
        
        // Generate unique username if not provided
        let finalUsername = username || email.split('@')[0];
        finalUsername = finalUsername.toLowerCase().trim();
        
        // Check if username already exists, if so append random suffix
        const existingUsername = await User.findOne({ username: finalUsername });
        if (existingUsername) {
            finalUsername = `${finalUsername}${Math.floor(Math.random() * 10000)}`;
        }

        user = await User.create({
            username: finalUsername,
            email: email.toLowerCase().trim(),
            fullName: fullName || email.split('@')[0],
            password: randomPassword,
            isVerified: true // Clerk already verified the email
        });
        sendWelcomeEmail(user.email, user.fullName).catch((err) => console.error("Welcome email failed:", err?.message));
    }

    // Generate tokens
    const {accessToken, refreshToken} = await generateAccessAndRefreshTokens(user._id);
    const loggedInUser = await User.findById(user._id).select("-password -refreshToken");

    // Add imageUrl to response if provided
    const userData = {
        ...loggedInUser.toObject(),
        imageUrl: imageUrl || null
    };

    const options = {
        httpOnly: true,
        secure: true
    };

    return res
        .status(200)
        .cookie("accessToken", accessToken, options)
        .cookie("refreshToken", refreshToken, options)
        .json(new ApiResponse(200, "Clerk user logged in successfully", {
            user: userData,
            accessToken,
            refreshToken
        }));
});

const forgotPassword = asyncHandler(async (req, res) => {
    const { email } = req.body;

    if (!email) {
        throw new ApiError(400, "Email is required");
    }

    const user = await User.findOne({ email: email.toLowerCase() });

    if (!user) {
        // Don't reveal if user exists or not for security
        return res.status(200).json(new ApiResponse(200, "If an account exists with this email, a password reset link has been sent"));
    }

    // Generate reset token (6-digit code)
    const resetToken = Math.floor(100000 + Math.random() * 900000).toString();
    
    // Hash the token before saving
    const crypto = await import('crypto');
    const hashedToken = crypto.createHash('sha256').update(resetToken).digest('hex');
    
    // Save hashed token and expiry (15 minutes)
    user.resetPasswordToken = hashedToken;
    user.resetPasswordExpires = Date.now() + 15 * 60 * 1000; // 15 minutes
    await user.save({ validateBeforeSave: false });

    // Send email with reset code
    try {
        const { data, error } = await resend.emails.send({
            from: 'AimDSA <noreply@aimdsa.me>',
            to: [email],
            subject: 'Password Reset Code - AimDSA',
            html: getPasswordResetEmailTemplate(resetToken, user.fullName),
        });

        if (error) {
            console.error('Resend email error:', error);
            // Clear the reset token if email fails
            user.resetPasswordToken = undefined;
            user.resetPasswordExpires = undefined;
            await user.save({ validateBeforeSave: false });
            throw new ApiError(500, "Failed to send password reset email");
        }

        return res.status(200).json(new ApiResponse(200, "Password reset code sent to your email"));
    } catch (error) {
        user.resetPasswordToken = undefined;
        user.resetPasswordExpires = undefined;
        await user.save({ validateBeforeSave: false });
        throw new ApiError(500, "Failed to send password reset email");
    }
});

const resetPassword = asyncHandler(async (req, res) => {
    const { email, resetToken, newPassword } = req.body;

    if (!email || !resetToken || !newPassword) {
        throw new ApiError(400, "Email, reset code, and new password are required");
    }

    if (newPassword.length < 6) {
        throw new ApiError(400, "Password must be at least 6 characters long");
    }

    // Hash the provided token to compare
    const crypto = await import('crypto');
    const hashedToken = crypto.createHash('sha256').update(resetToken).digest('hex');

    const user = await User.findOne({
        email: email.toLowerCase(),
        resetPasswordToken: hashedToken,
        resetPasswordExpires: { $gt: Date.now() }
    });

    if (!user) {
        throw new ApiError(400, "Invalid or expired reset code");
    }

    // Update password
    user.password = newPassword;
    user.resetPasswordToken = undefined;
    user.resetPasswordExpires = undefined;
    await user.save();

    return res.status(200).json(new ApiResponse(200, "Password reset successful. You can now login with your new password"));
});

const getPasswordResetEmailTemplate = (resetCode, fullName) => {
    return `
        <!DOCTYPE html>
        <html>
        <head>
            <meta charset="utf-8">
            <style>
                body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; line-height: 1.6; color: #1a1a1a; margin: 0; padding: 0; background-color: #f9f9f9; }
                .container { max-width: 600px; margin: 40px auto; background: #ffffff; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 15px rgba(0,0,0,0.05); border: 1px solid #eaeaea; }
                .header { background: #000000; padding: 30px; text-align: center; }
                .header h1 { color: #ffffff; margin: 0; font-size: 24px; letter-spacing: 2px; }
                .content { padding: 40px; text-align: center; }
                .code-card { background: #f4f4f4; border-radius: 8px; padding: 20px; margin: 30px 0; border: 1px dashed #cccccc; }
                .reset-code { font-size: 36px; font-weight: bold; letter-spacing: 8px; color: #000000; margin: 10px 0; }
                .expiry { color: #666666; font-size: 14px; margin-top: 10px; }
                .footer { padding: 30px; text-align: center; font-size: 13px; color: #888888; background: #fafafa; border-top: 1px solid #eaeaea; }
                .security-note { font-size: 12px; color: #999999; margin-top: 20px; }
            </style>
        </head>
        <body>
            <div class="container">
                <div class="header">
                    <h1>⌘ AIMDSA</h1>
                </div>
                <div class="content">
                    <h2 style="color: #1a1a1a; margin-bottom: 10px;">Password Reset Request</h2>
                    <p style="color: #555555; margin-bottom: 30px;">Hi ${fullName || 'there'},</p>
                    <p style="color: #555555;">We received a request to reset your password. Use the code below to reset your password:</p>
                    <div class="code-card">
                        <div class="reset-code">${resetCode}</div>
                        <div class="expiry">⏱ This code expires in 15 minutes</div>
                    </div>
                    <p style="color: #555555; font-size: 14px;">If you didn't request a password reset, please ignore this email or contact support if you have concerns.</p>
                    <div class="security-note">
                        <p>For your security, never share this code with anyone. AimDSA will never ask you for this code.</p>
                    </div>
                </div>
                <div class="footer">
                    <p style="margin: 0;">© ${new Date().getFullYear()} AimDSA. All rights reserved.</p>
                    <p style="margin: 10px 0 0 0;">Prepare. Practice. Succeed.</p>
                </div>
            </div>
        </body>
        </html>
    `;
};

const updateLeetCodeUsername = asyncHandler(async (req, res) => {
    const { leetcodeUsername } = req.body;

    if (!leetcodeUsername) {
        throw new ApiError(400, "LeetCode username is required");
    }

    // Validate username format (alphanumeric, hyphens, underscores)
    const usernameRegex = /^[a-zA-Z0-9_-]+$/;
    if (!usernameRegex.test(leetcodeUsername)) {
        throw new ApiError(400, "Invalid LeetCode username format. Only letters, numbers, hyphens, and underscores are allowed.");
    }

    const user = await User.findByIdAndUpdate(
        req.user?._id,
        {
            $set: {
                leetcodeUsername: leetcodeUsername.toLowerCase().trim()
            }
        },
        { new: true }
    ).select("-password -refreshToken");

    return res.status(200)
        .json(new ApiResponse(200, "LeetCode username updated successfully", user));
});

// Get user profile by email (for Clerk users)
const getUserByEmail = asyncHandler(async (req, res) => {
    const { email } = req.body;

    if (!email) {
        throw new ApiError(400, "Email is required");
    }

    const user = await User.findOne({ 
        email: email.toLowerCase().trim() 
    }).select("email username fullName leetcodeUsername");

    if (!user) {
        throw new ApiError(404, "User not found");
    }

    return res.status(200).json(
        new ApiResponse(200, "User profile fetched successfully", user)
    );
});

export {
  registerUser,
  loginUser,
  logoutUser,
  refreshAccessToken,
  changeCurrentPassword,
  getCurrentUser,
  updateAccountDetails,
  sendVerificationEmail,
  verifyEmailAndCreateUser,
  resendActivationCode,
  clerkLogin,
  forgotPassword,
  resetPassword,
  updateLeetCodeUsername,
  getUserByEmail
};