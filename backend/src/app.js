import express, { urlencoded } from 'express';
import cookieParser from 'cookie-parser';
import cors from 'cors';
const app = express();

app.use(cors({
    origin : process.env.CORS_ORIGIN || '*',
    credentials : true
}))

 app.use(express.json({limit : "50mb"}));
 app.use(urlencoded({extended : true, limit : "50mb"}));
 app.use(express.static('public'));
 app.use(cookieParser());
 
// Routes import 
import userRouter from './routes/user.routes.js';
import questionRouter from './routes/question.routes.js';
import questionStatusRouter from './routes/questionStatus.routes.js';

// Routes declaration
app.use("/api/v1/users", userRouter);
app.use("/api/v1/questions", questionRouter);
app.use("/api/v1/status", questionStatusRouter);

export {app};
