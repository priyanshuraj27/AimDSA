import mongoose, { Schema } from "mongoose";

const questionSchema = new Schema({
    questionId: {
        type: String,
        required: true,
        index: true
    },
    title: {
        type: String,
        required: true,
        trim: true
    },
    url: {
        type: String,
        required: true
    },
    difficulty: {
        type: String,
        enum: ['Easy', 'Medium', 'Hard'],
        required: true
    },
    topic: {
        type: [String],
        default: [],
        trim: true
    },
    companies: {
        type: [{
            name: {
                type: String,
                required: true,
                lowercase: true,
                trim: true
            },
            frequency: {
                type: String,
                default: "N/A"
            },
            timePeriod: {
                type: String,
                enum: ['all', '30-days', '3-months', '6-months', '6+ months'],
                default: 'all'
            },
            acceptanceRate: {
                type: String,
                default: "N/A"
            }
        }],
        required: true,
        validate: {
            validator: function(v) {
                return v && v.length > 0;
            },
            message: 'At least one company must be specified'
        }
    },
}, { timestamps: true });

// Compound unique index to prevent duplicate question-company combinations
questionSchema.index({ questionId: 1, 'companies.name': 1 }, { unique: true });

// Index for efficient querying by company
questionSchema.index({ 'companies.name': 1, difficulty: 1, 'companies.timePeriod': 1 });

export const Question = mongoose.model("Question", questionSchema);
