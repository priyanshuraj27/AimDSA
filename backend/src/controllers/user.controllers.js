import {asyncHandler} from "../utils/asyncHandler.js";
import {ApiError} from "../utils/ApiError.js"
import {User} from "../models/user.models.js"
import {ApiResponse} from "../utils/ApiResponse.js"
import jwt from "jsonwebtoken"
import mongoose from "mongoose";
import nodemailer from "nodemailer";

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

    // Create user object and enter in database
    const user = await User.create({
        fullName,
        email,
        password,
        username: username.toLowerCase(),
    });

    // Check for User
    const createdUser = await User.findById(user._id).select("-password -refreshToken");
    
    if (!createdUser) {
        throw new ApiError(500, "Something went wrong while registering the user");
    }

    return res.status(201).json(
        new ApiResponse(201, "User registered successfully", {user: createdUser})
    );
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

    const transporter = nodemailer.createTransport({
        host: "smtppro.zoho.in",
        port: 465,
        secure: true, // SSL
        auth: {
            user: process.env.EMAIL_USER,
            pass: process.env.EMAIL_PASS,
        },
    });

    try {
        await transporter.sendMail({
            from: `"AIMDSA" <${process.env.EMAIL_USER}>`,
            to: email,
            subject: "Verify your email",
            text: `Hi,\n\nYour AIMDSA verification code is: ${otp}\n\nThis code is valid for 10 minutes.\nPlease do not share it with anyone.\n\nIf you did not request this verification, you can safely ignore this email.\n\nThanks,\nAIMDSA Team`,
            html: `
                <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
                    <h2 style="color: #333;">Hi,</h2>
                    <p>Your <strong>AIMDSA</strong> verification code is:</p>
                    <h1 style="color: #4CAF50; letter-spacing: 2px;">${otp}</h1>
                    <p>This code is valid for <strong>10 minutes</strong>.</p>
                    <p>Please do not share it with anyone.</p>
                    <p style="color: #666; font-size: 14px;">If you did not request this verification, you can safely ignore this email.</p>
                    <br/>
                    <p>Thanks,</p>
                    <p><strong>AIMDSA Team</strong></p>
                    <p><a href="mailto:noreply@aimdsa.me" style="color: #007BFF; text-decoration: none;">noreply@aimdsa.me</a></p>
                </div>
            `,
        });

        return res.status(200).json(
            new ApiResponse(200, "OTP sent successfully", { otp }) // Sending OTP back for testing/verification purpose (usually you wouldn't do this in prod without hashing)
        );
    } catch (error) {
        console.error("Email sending failed:", error);
        throw new ApiError(500, "Failed to send verification email");
    }
});

export {
  registerUser,
  loginUser,
  logoutUser,
  refreshAccessToken,
  changeCurrentPassword,
  getCurrentUser,
  updateAccountDetails,
  sendVerificationEmail
};