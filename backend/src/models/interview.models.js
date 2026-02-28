import mongoose, { Schema } from "mongoose";

const questionSnapshotSchema = new Schema(
    {
        title: { type: String, trim: true },
        difficulty: { type: String, trim: true },
        url: { type: String, trim: true },
        questionId: { type: String, trim: true },
        topic: { type: [String], default: [] },
        solved: { type: Boolean, default: false }
    },
    { _id: false }
);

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
        },
        timeElapsed: {
            type: Number,
            default: 0,
            min: 0
        },
        questions: {
            type: [questionSnapshotSchema],
            default: []
        }
    },
    {
        timestamps: true
    }
);

export const Interview = mongoose.model("Interview", interviewSchema);
