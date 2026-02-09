import { Router } from "express";
import {
    createPlan,
    getAllPlans,
    getPlanById,
    updatePlan,
    deletePlan,
    addTarget,
    updateTarget,
    deleteTarget
} from "../controllers/targettrack.controllers.js";
import { verifyJWT } from "../middlewares/auth.middleware.js";

const targettrackRouter = Router();

// All routes require authentication
targettrackRouter.use(verifyJWT);

// ==================== PLAN ROUTES ====================
// POST /targettrack/plans - Create a new plan
targettrackRouter.route("/plans").post(createPlan);

// GET /targettrack/plans - Get all plans for logged-in user
targettrackRouter.route("/plans").get(getAllPlans);

// GET /targettrack/plans/:planId - Get plan details with targets
targettrackRouter.route("/plans/:planId").get(getPlanById);

// PUT /targettrack/plans/:planId - Update a plan
targettrackRouter.route("/plans/:planId").put(updatePlan);

// DELETE /targettrack/plans/:planId - Delete a plan and its targets
targettrackRouter.route("/plans/:planId").delete(deletePlan);

// ==================== TARGET ROUTES ====================
// POST /targettrack/plans/:planId/targets - Add target to a plan
targettrackRouter.route("/plans/:planId/targets").post(addTarget);

// PATCH /targettrack/targets/:targetId - Update a target
targettrackRouter.route("/targets/:targetId").patch(updateTarget);

// DELETE /targettrack/targets/:targetId - Delete a target
targettrackRouter.route("/targets/:targetId").delete(deleteTarget);

export default targettrackRouter;
