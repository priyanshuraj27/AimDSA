import express, { urlencoded } from 'express';
import cookieParser from 'cookie-parser';
import cors from 'cors';
const app = express();

const allowedOrigins = [
  "https://aimdsa.me",
  "https://www.aimdsa.me",
  "https://api.aimdsa.me",
  "http://localhost:5173",
  "http://localhost:3000",
];

app.use(cors({
    origin: allowedOrigins,
    credentials: true
}))

 app.use(express.json({limit : "50mb"}));
 app.use(urlencoded({extended : true, limit : "50mb"}));
 app.use(express.static('public'));
 app.use(cookieParser());
 
// Health check endpoint
app.get('/health', (req, res) => {
    res.status(200).json({ 
        status: 'ok', 
        timestamp: new Date().toISOString(),
        uptime: process.uptime()
    });
});

// Routes import 
import userRouter from './routes/user.routes.js';
import questionRouter from './routes/question.routes.js';
import questionStatusRouter from './routes/questionStatus.routes.js';
import questionPickerRouter from './routes/questionPicker.routes.js';

// Routes declaration
app.use("/api/v1/users", userRouter);
app.use("/api/v1/questions", questionRouter);
app.use("/api/v1/status", questionStatusRouter);
app.use("/api/v1/picker", questionPickerRouter);

// Global Error Handler
app.use((err, req, res, next) => {
    const statusCode = err.statusCode || 500;
    const message = err.message || "Internal Server Error";
    const errors = err.errors || [];

    res.status(statusCode).json({
        success: false,
        message,
        errors,
        data: null
    });
});

export {app};
