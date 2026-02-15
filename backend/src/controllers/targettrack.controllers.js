import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { Plan } from "../models/plan.models.js";
import { Target } from "../models/target.models.js";
import { Question } from "../models/question.models.js";
import mongoose from "mongoose";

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

    const selectedQuestions = [];

    // Algorithm to select questions for each company
    for (const companyName of companies) {
        // 1. Fetch questions for this company
        const companyQuestions = await Question.find({
            "companies.name": companyName.toLowerCase().trim()
        }).lean();

        if (companyQuestions.length === 0) continue;

        // 2. Algorithm: Calculate tag frequencies for weighting
        const tagFreq = {};
        companyQuestions.forEach(q => {
            q.topic?.forEach(tag => {
                tagFreq[tag] = (tagFreq[tag] || 0) + 1;
            });
        });

        // 3. Weight questions based on most asked tags
        const weightedPool = companyQuestions.map(q => {
            let weight = 1;
            q.topic?.forEach(tag => {
                weight += (tagFreq[tag] || 0);
            });
            return { question: q, weight };
        });

        // 4. Select questions using weighted randomness
        const companySelection = [];
        const poolCopy = [...weightedPool];
        const countToSelect = Math.min(questionsPerCompany, poolCopy.length);

        for (let i = 0; i < countToSelect; i++) {
            const totalWeight = poolCopy.reduce((sum, item) => sum + item.weight, 0);
            let randomVal = Math.random() * totalWeight;

            for (let j = 0; j < poolCopy.length; j++) {
                randomVal -= poolCopy[j].weight;
                if (randomVal <= 0) {
                    companySelection.push(poolCopy[j].question);
                    poolCopy.splice(j, 1); // Remove selected to avoid duplicates
                    break;
                }
            }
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

    // Get target counts for each plan
    const planIds = plans.map(p => p._id);
    const targetCounts = await Target.aggregate([
        { $match: { plan: { $in: planIds } } },
        {
            $group: {
                _id: "$plan",
                totalTargets: { $sum: 1 },
                completedTargets: {
                    $sum: { $cond: [{ $eq: ["$status", "completed"] }, 1, 0] }
                }
            }
        }
    ]);

    // Map target counts to plans
    const countMap = {};
    targetCounts.forEach(tc => {
        countMap[tc._id.toString()] = {
            totalTargets: tc.totalTargets,
            completedTargets: tc.completedTargets
        };
    });

    const plansWithCounts = plans.map(plan => ({
        ...plan,
        totalTargets: countMap[plan._id.toString()]?.totalTargets || 0,
        completedTargets: countMap[plan._id.toString()]?.completedTargets || 0
    }))
        // Filter out plans with no targets (corrupted/orphaned plans)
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
