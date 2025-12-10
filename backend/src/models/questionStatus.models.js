import mongoose, { Schema } from "mongoose";

const questionStatusSchema = new Schema({
    user: {
        type: Schema.Types.ObjectId,
        ref: "User",
        required: true,
        index: true
    },
    question: {
        type: Schema.Types.ObjectId,
        ref: "Question",
        required: true,
        index: true
    },
    questionId: {
        type: String,
        required: true,
        index: true
    },
    company: {
        type: String,
        required: true,
        lowercase: true,
        trim: true,
        index: true
    },
    isCompleted: {
        type: Boolean,
        default: false
    },
    completedAt: {
        type: Date
    },
    notes: {
        type: String,
        trim: true
    }
}, { timestamps: true });

// Compound unique index to prevent duplicate entries
questionStatusSchema.index({ user: 1, questionId: 1, company: 1 }, { unique: true });

// Update completedAt when isCompleted changes to true
questionStatusSchema.pre('save', function(next) {
    if (this.isModified('isCompleted') && this.isCompleted) {
        this.completedAt = new Date();
    } else if (this.isModified('isCompleted') && !this.isCompleted) {
        this.completedAt = undefined;
    }
    next();
});

export const QuestionStatus = mongoose.model("QuestionStatus", questionStatusSchema);
