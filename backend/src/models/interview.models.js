import mongoose, { Schema } from "mongoose";

const interviewSchema = new Schema(
    {
        user: {
            type: Schema.Types.ObjectId,
            ref: "User",
            required: true
        },
        company: {
            type: String,
            required: true,
            trim: true
        },
        date: {
            type: Date,
            default: Date.now
        },
        questionsSolved: {
            type: Number,
            required: true,
            min: 0
        },
        totalQuestions: {
            type: Number,
            required: true,
            default: 2
        },
        score: {
            type: Number,
            required: true,
            min: 0,
            max: 10
        },
        outcome: {
            type: String,
            enum: ["OFFERED", "REJECTED"],
            required: true
        }
    },
    {
        timestamps: true
    }
);

export const Interview = mongoose.model("Interview", interviewSchema);
