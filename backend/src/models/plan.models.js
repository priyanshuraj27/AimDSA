import mongoose, { Schema } from "mongoose";

const planSchema = new Schema({
    user: {
        type: Schema.Types.ObjectId,
        ref: "User",
        required: true,
        index: true
    },
    title: {
        type: String,
        required: [true, "Plan title is required"],
        unique: true,
        trim: true,
        maxLength: 200
    },
    slug: {
        type: String,
        unique: true,
        required: true,
        index: true,
        lowercase: true,
        trim: true
    },
    description: {
        type: String,
        trim: true,
        maxLength: 1000
    },
    startDate: {
        type: Date
    },
    endDate: {
        type: Date
    },
    status: {
        type: String,
        enum: ["active", "completed", "archived"],
        default: "active"
    },
    companies: {
        type: [String],
        default: []
    },
    totalQuestions: {
        type: Number,
        default: 0
    }
}, { timestamps: true });

// Index for efficient user-based queries
planSchema.index({ user: 1, status: 1 });
planSchema.index({ user: 1, createdAt: -1 });

export const Plan = mongoose.model("Plan", planSchema);
