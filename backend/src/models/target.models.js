import mongoose, { Schema } from "mongoose";

const targetSchema = new Schema({
    plan: {
        type: Schema.Types.ObjectId,
        ref: "Plan",
        required: true,
        index: true
    },
    user: {
        type: Schema.Types.ObjectId,
        ref: "User",
        required: true,
        index: true
    },
    question: {
        type: Schema.Types.ObjectId,
        ref: "Question"
    },
    title: {
        type: String,
        required: [true, "Target title is required"],
        trim: true,
        maxLength: 200
    },
    goalValue: {
        type: Number,
        required: [true, "Goal value is required"],
        min: [1, "Goal value must be at least 1"]
    },
    currentProgress: {
        type: Number,
        default: 0,
        min: [0, "Current progress cannot be negative"]
    },
    deadline: {
        type: Date
    },
    status: {
        type: String,
        enum: ["active", "completed"],
        default: "active"
    }
}, {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
});

// Virtual field for progress percentage calculation
targetSchema.virtual("progressPercentage").get(function () {
    if (!this.goalValue || this.goalValue === 0) return 0;
    const percentage = (this.currentProgress / this.goalValue) * 100;
    return Math.min(Math.round(percentage * 100) / 100, 100); // Cap at 100%, 2 decimal places
});

// Index for efficient queries
targetSchema.index({ plan: 1, status: 1 });
targetSchema.index({ user: 1, status: 1 });

// Auto-complete target when progress meets goal
targetSchema.pre("save", function (next) {
    if (this.currentProgress >= this.goalValue && this.status !== "completed") {
        this.status = "completed";
    }
    next();
});

export const Target = mongoose.model("Target", targetSchema);
