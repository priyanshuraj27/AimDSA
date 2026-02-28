import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { Plan } from "../models/plan.models.js";
import { Target } from "../models/target.models.js";
import { Question } from "../models/question.models.js";
import { QuestionStatus } from "../models/questionStatus.models.js";
import { parseFrequencyWeight, getTimePeriodWeight, getCompanyEntry } from "../utils/questionWeightUtils.js";
import mongoose from "mongoose";

const MAX_QUESTIONS_PER_TOPIC_PER_COMPANY = 2;
const TARGET_EASY_RATIO = 0.25;
const TARGET_MEDIUM_RATIO = 0.5;
const TARGET_HARD_RATIO = 0.25;

// ==================== PLAN OPERATIONS ====================

// Create a new plan
// Create a new plan with company-based question selection
const createPlan = asyncHandler(async (req, res) => {
    const { title, description, startDate, endDate, companies, totalQuestions } = req.body;
    const userId = req.user._id;

    if (!title || !title.trim()) {
        throw new ApiError(400, "Plan title is required");
    }

    const slug = title.trim().toLowerCase().replace(/[^\w\s-]/g, '').replace(/[\s_-]+/g, '-').replace(/^-+|-+$/g, '');

    // Check if title or slug already exists
    const existingPlan = await Plan.findOne({ $or: [{ title: title.trim() }, { slug }] });
    if (existingPlan) {
        throw new ApiError(409, "A plan with this title already exists. Please choose a unique name.");
    }

    if (!companies || !Array.isArray(companies) || companies.length === 0) {
        throw new ApiError(400, "At least one company must be selected");
    }

    const targetQuestionCount = totalQuestions || companies.length * 5; // Default 5 per company
    const questionsPerCompany = Math.floor(targetQuestionCount / companies.length);

    // Validate dates if provided
    if (startDate && endDate && new Date(startDate) > new Date(endDate)) {
        throw new ApiError(400, "Start date cannot be after end date");
    }

    const completedQuestionIds = new Set(
        (await QuestionStatus.find({ user: userId, isCompleted: true }).select("questionId").lean()).map(s => s.questionId)
    );

    const selectedQuestions = [];

    for (const companyName of companies) {
        let companyQuestions = await Question.find({
            "companies.name": companyName.toLowerCase().trim()
        }).lean();

        if (companyQuestions.length === 0) continue;

        const withoutCompleted = companyQuestions.filter(q => !completedQuestionIds.has(q.questionId));
        if (withoutCompleted.length >= questionsPerCompany) {
            companyQuestions = withoutCompleted;
        }

        const tagFreq = {};
        companyQuestions.forEach(q => {
            q.topic?.forEach(tag => {
                tagFreq[tag] = (tagFreq[tag] || 0) + 1;
            });
        });

        const topicCount = {};
        const difficultyCount = { Easy: 0, Medium: 0, Hard: 0 };

        const weightedPool = companyQuestions.map(q => {
            let weight = 1;
            q.topic?.forEach(tag => {
                weight += (tagFreq[tag] || 0);
            });
            const entry = getCompanyEntry(q, companyName);
            if (entry) {
                weight *= parseFrequencyWeight(entry.frequency);
                weight *= getTimePeriodWeight(entry.timePeriod);
            }
            return { question: q, weight };
        });

        const companySelection = [];
        const poolCopy = weightedPool.map(x => ({ ...x }));
        const countToSelect = Math.min(questionsPerCompany, poolCopy.length);

        for (let i = 0; i < countToSelect; i++) {
            const total = poolCopy.reduce((sum, item) => {
                const primaryTopic = item.question.topic?.[0];
                if (primaryTopic && (topicCount[primaryTopic] || 0) >= MAX_QUESTIONS_PER_TOPIC_PER_COMPANY) return sum;
                return sum + item.weight;
            }, 0);
            if (total <= 0) break;
            let r = Math.random() * total;
            let chosenIdx = -1;
            for (let j = 0; j < poolCopy.length; j++) {
                const primaryTopic = poolCopy[j].question.topic?.[0];
                if (primaryTopic && (topicCount[primaryTopic] || 0) >= MAX_QUESTIONS_PER_TOPIC_PER_COMPANY) continue;
                r -= poolCopy[j].weight;
                if (r <= 0) {
                    chosenIdx = j;
                    break;
                }
            }
            if (chosenIdx < 0) chosenIdx = poolCopy.findIndex(item => {
                const t = item.question.topic?.[0];
                return !t || (topicCount[t] || 0) < MAX_QUESTIONS_PER_TOPIC_PER_COMPANY;
            });
            if (chosenIdx < 0) break;
            const chosen = poolCopy[chosenIdx];
            const q = chosen.question;
            chosen.question.topic?.forEach(t => {
                topicCount[t] = (topicCount[t] || 0) + 1;
            });
            difficultyCount[q.difficulty] = (difficultyCount[q.difficulty] || 0) + 1;
            companySelection.push(q);
            poolCopy.splice(chosenIdx, 1);

            const selectedSoFar = companySelection.length;
            poolCopy.forEach(item => {
                const d = item.question.difficulty;
                const ratio = selectedSoFar > 0 ? (difficultyCount[d] || 0) / selectedSoFar : 0;
                const target = d === "Easy" ? TARGET_EASY_RATIO : d === "Medium" ? TARGET_MEDIUM_RATIO : TARGET_HARD_RATIO;
                if (ratio < target) item.weight *= 1.3;
            });
        }
        selectedQuestions.push(...companySelection);
    }

    if (selectedQuestions.length === 0) {
        throw new ApiError(404, "No questions found for the selected companies");
    }

    // Create the Plan
    const plan = await Plan.create({
        user: userId,
        title: title.trim(),
        description: description?.trim(),
        startDate: startDate ? new Date(startDate) : undefined,
        endDate: endDate ? new Date(endDate) : undefined,
        companies: companies.map(c => c.trim()),
        totalQuestions: selectedQuestions.length,
        slug
    });

    // Bulk create Targets for the selected questions
    const targetsToCreate = selectedQuestions.map(q => ({
        plan: plan._id,
        user: userId,
        question: q._id,
        title: q.title,
        goalValue: 1, // Simple target: solve the question
        currentProgress: 0,
        status: "active"
    }));

    await Target.insertMany(targetsToCreate);

    return res.status(201).json(
        new ApiResponse(201, "Plan created successfully with selected questions", {
            plan,
            questionsCount: selectedQuestions.length
        })
    );
});

// Get all plans for logged-in user
const getAllPlans = asyncHandler(async (req, res) => {
    const userId = req.user._id;
    const { status } = req.query;

    const query = { user: userId };
    if (status && ["active", "completed", "archived"].includes(status)) {
        query.status = status;
    }

    const plans = await Plan.find(query)
        .sort({ createdAt: -1 })
        .lean();

    const planIds = plans.map(p => p._id);
    const targetCounts = await Target.aggregate([
        { $match: { plan: { $in: planIds } } },
        { $group: { _id: "$plan", totalTargets: { $sum: 1 } } }
    ]);
    const totalByPlan = {};
    targetCounts.forEach(tc => { totalByPlan[tc._id.toString()] = tc.totalTargets; });

    // Completed = count of plan targets whose question user has marked complete (QuestionStatus)
    const targetsWithQuestions = await Target.find({ plan: { $in: planIds } })
        .select("plan question")
        .populate("question", "questionId")
        .lean();
    const planQuestionIds = {};
    targetsWithQuestions.forEach(t => {
        const pid = t.plan.toString();
        if (!planQuestionIds[pid]) planQuestionIds[pid] = [];
        if (t.question?.questionId) planQuestionIds[pid].push(t.question.questionId);
    });
    const completedQuestionIds = new Set(
        (await QuestionStatus.find({ user: userId, isCompleted: true }).select("questionId").lean()).map(s => s.questionId)
    );
    const completedByPlan = {};
    Object.keys(planQuestionIds).forEach(pid => {
        completedByPlan[pid] = planQuestionIds[pid].filter(qId => completedQuestionIds.has(qId)).length;
    });

    const plansWithCounts = plans.map(plan => ({
        ...plan,
        totalTargets: totalByPlan[plan._id.toString()] || 0,
        completedTargets: completedByPlan[plan._id.toString()] || 0
    }))
        .filter(plan => plan.totalTargets > 0);

    return res.status(200).json(
        new ApiResponse(200, "Plans fetched successfully", plansWithCounts)
    );
});

// Get single plan by SLUG or ID with its targets
const getPlanById = asyncHandler(async (req, res) => {
    const { planId } = req.params; // This will now be treated as slug OR id
    const userId = req.user._id;

    let query = { user: userId };

    if (mongoose.Types.ObjectId.isValid(planId)) {
        query._id = planId;
    } else {
        query.slug = planId;
    }

    const plan = await Plan.findOne(query).lean();

    if (!plan) {
        throw new ApiError(404, "Plan not found");
    }

    // Get all targets for this plan and populate question details
    const targets = await Target.find({ plan: plan._id })
        .populate("question")
        .sort({ createdAt: -1 });

    return res.status(200).json(
        new ApiResponse(200, "Plan fetched successfully", {
            ...plan,
            targets
        })
    );
});

// Update a plan
const updatePlan = asyncHandler(async (req, res) => {
    const { planId } = req.params;
    const { title, description, startDate, endDate, status } = req.body;
    const userId = req.user._id;

    if (!mongoose.Types.ObjectId.isValid(planId)) {
        throw new ApiError(400, "Invalid plan ID");
    }

    const plan = await Plan.findOne({ _id: planId, user: userId });

    if (!plan) {
        throw new ApiError(404, "Plan not found");
    }

    // Validate dates if provided
    const newStartDate = startDate !== undefined ? startDate : plan.startDate;
    const newEndDate = endDate !== undefined ? endDate : plan.endDate;

    if (newStartDate && newEndDate && new Date(newStartDate) > new Date(newEndDate)) {
        throw new ApiError(400, "Start date cannot be after end date");
    }

    // Update fields if provided
    if (title !== undefined) plan.title = title.trim();
    if (description !== undefined) plan.description = description?.trim();
    if (startDate !== undefined) plan.startDate = startDate ? new Date(startDate) : undefined;
    if (endDate !== undefined) plan.endDate = endDate ? new Date(endDate) : undefined;
    if (status !== undefined && ["active", "completed", "archived"].includes(status)) {
        plan.status = status;
    }

    await plan.save();

    return res.status(200).json(
        new ApiResponse(200, "Plan updated successfully", plan)
    );
});

// Delete a plan and all its targets
const deletePlan = asyncHandler(async (req, res) => {
    const { planId } = req.params;
    const userId = req.user._id;

    if (!mongoose.Types.ObjectId.isValid(planId)) {
        throw new ApiError(400, "Invalid plan ID");
    }

    const plan = await Plan.findOne({ _id: planId, user: userId });

    if (!plan) {
        throw new ApiError(404, "Plan not found");
    }

    // Delete all targets associated with this plan
    await Target.deleteMany({ plan: planId });

    // Delete the plan
    await Plan.deleteOne({ _id: planId });

    return res.status(200).json(
        new ApiResponse(200, "Plan and associated targets deleted successfully", { planId })
    );
});

// ==================== TARGET OPERATIONS ====================

// Add a target to a plan
const addTarget = asyncHandler(async (req, res) => {
    const { planId } = req.params;
    const { title, goalValue, currentProgress, deadline } = req.body;
    const userId = req.user._id;

    if (!mongoose.Types.ObjectId.isValid(planId)) {
        throw new ApiError(400, "Invalid plan ID");
    }

    if (!title || !title.trim()) {
        throw new ApiError(400, "Target title is required");
    }

    if (goalValue === undefined || goalValue < 1) {
        throw new ApiError(400, "Goal value must be at least 1");
    }

    // Verify plan exists and belongs to user
    const plan = await Plan.findOne({ _id: planId, user: userId });

    if (!plan) {
        throw new ApiError(404, "Plan not found");
    }

    const target = await Target.create({
        plan: planId,
        user: userId,
        title: title.trim(),
        goalValue,
        currentProgress: currentProgress || 0,
        deadline: deadline ? new Date(deadline) : undefined
    });

    return res.status(201).json(
        new ApiResponse(201, "Target created successfully", target)
    );
});

// Update a target
const updateTarget = asyncHandler(async (req, res) => {
    const { targetId } = req.params;
    const { title, goalValue, currentProgress, deadline, status } = req.body;
    const userId = req.user._id;

    if (!mongoose.Types.ObjectId.isValid(targetId)) {
        throw new ApiError(400, "Invalid target ID");
    }

    const target = await Target.findOne({ _id: targetId, user: userId });

    if (!target) {
        throw new ApiError(404, "Target not found");
    }

    // Update fields if provided
    if (title !== undefined) target.title = title.trim();
    if (goalValue !== undefined) {
        if (goalValue < 1) {
            throw new ApiError(400, "Goal value must be at least 1");
        }
        target.goalValue = goalValue;
    }
    if (currentProgress !== undefined) {
        if (currentProgress < 0) {
            throw new ApiError(400, "Current progress cannot be negative");
        }
        target.currentProgress = currentProgress;
    }
    if (deadline !== undefined) {
        target.deadline = deadline ? new Date(deadline) : undefined;
    }
    if (status !== undefined && ["active", "completed"].includes(status)) {
        target.status = status;
    }

    await target.save();

    return res.status(200).json(
        new ApiResponse(200, "Target updated successfully", target)
    );
});

// Delete a target
const deleteTarget = asyncHandler(async (req, res) => {
    const { targetId } = req.params;
    const userId = req.user._id;

    if (!mongoose.Types.ObjectId.isValid(targetId)) {
        throw new ApiError(400, "Invalid target ID");
    }

    const target = await Target.findOne({ _id: targetId, user: userId });

    if (!target) {
        throw new ApiError(404, "Target not found");
    }

    await Target.deleteOne({ _id: targetId });

    return res.status(200).json(
        new ApiResponse(200, "Target deleted successfully", { targetId })
    );
});

export {
    createPlan,
    getAllPlans,
    getPlanById,
    updatePlan,
    deletePlan,
    addTarget,
    updateTarget,
    deleteTarget
};
