import { Router } from "express";
import { getAllSheets, getSheetById, getSheetsProgress } from "../controllers/sheet.controllers.js";
import { verifyJWT } from "../middlewares/auth.middleware.js";

const sheetRouter = Router();

// Optional auth middleware - attaches user if token present but doesn't block
const optionalAuth = (req, res, next) => {
    const authHeader = req.headers["authorization"];
    if (authHeader && authHeader.startsWith("Bearer ")) {
        return verifyJWT(req, res, next);
    }
    next();
};

// GET /sheets
sheetRouter.route("/").get(getAllSheets);

// GET /sheets/:sheetId  (optional auth to show completion status)
sheetRouter.route("/:sheetId").get(optionalAuth, getSheetById);

// GET /sheets/user-progress (protected)
sheetRouter.route("/user-progress/all").get(verifyJWT, getSheetsProgress);

export default sheetRouter;
