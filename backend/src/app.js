import express, { urlencoded } from "express";
import cookieParser from "cookie-parser";
import bodyParser from "body-parser";
import webhookRouter from "./routes/webhooks.routes.js";
import userRouter from "./routes/user.routes.js";
import questionRouter from "./routes/question.routes.js";
import questionStatusRouter from "./routes/questionStatus.routes.js";
import questionPickerRouter from "./routes/questionPicker.routes.js";
import targettrackRouter from "./routes/targettrack.routes.js";
import verificationRouter from "./routes/verification.routes.js";
import sheetRouter from "./routes/sheet.routes.js";
import interviewRouter from "./routes/interview.routes.js";

const app = express();

app.use((req, res, next) => {
  const origin = req.headers.origin;

  const allowedOrigins = [
    "https://www.aimdsa.me",
    "https://aimdsa.me",
    "https://api.aimdsa.me",
    "http://localhost:5173",
    "http://localhost:3000",
  ];

  if (allowedOrigins.includes(origin)) {
    res.setHeader("Access-Control-Allow-Origin", origin);
    res.setHeader("Vary", "Origin"); 
  }

  res.setHeader("Access-Control-Allow-Credentials", "true");
  res.setHeader(
    "Access-Control-Allow-Headers",
    "Content-Type, Authorization"
  );
  res.setHeader(
    "Access-Control-Allow-Methods",
    "GET,POST,PUT,PATCH,DELETE,OPTIONS"
  );

  // 🔥 Handle preflight
  if (req.method === "OPTIONS") {
    return res.sendStatus(204);
  }

  next();
});

/* =========================
   🔐 Webhook MUST come BEFORE express.json
========================= */
app.use(
  "/api/v1/webhooks",
  bodyParser.raw({ type: "application/json" }),
  webhookRouter
);

/* =========================
   Normal middleware
========================= */
app.use(express.json({ limit: "50mb" }));
app.use(urlencoded({ extended: true, limit: "50mb" }));
app.use(express.static("public"));
app.use(cookieParser());

/* =========================
   Health check
========================= */
app.get("/health", (req, res) => {
  res.status(200).json({
    status: "ok",
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
  });
});

/* =========================
   Routes
========================= */
app.use("/api/v1/users", userRouter);
app.use("/api/v1/questions", questionRouter);
app.use("/api/v1/status", questionStatusRouter);
app.use("/api/v1/picker", questionPickerRouter);
app.use("/api/v1/targettrack", targettrackRouter);
app.use("/api/v1/verification", verificationRouter);
app.use("/api/v1/sheets", sheetRouter);
app.use("/api/v1/interviews", interviewRouter);

/* =========================
   Global error handler
========================= */
app.use((err, req, res, next) => {
  const statusCode = err.statusCode || 500;
  const message = err.message || "Internal Server Error";

  res.status(statusCode).json({
    success: false,
    message,
    errors: err.errors || [],
    data: null,
  });
});

export { app };
