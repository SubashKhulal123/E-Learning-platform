
import express from "express";
import dotenv from 'dotenv';
import cookieParser from "cookie-parser";
import cors from 'cors';
import connectDB from "./database/db.js";
import userRoute from './routes/user.routes.js';
import courseRoute from './routes/course.routes.js';
import mediaRoute from './routes/media.routes.js';
import purchaseRoute from './routes/coursePurchase.routes.js';
import courseProgressRoute from './routes/courseProgress.routes.js';

dotenv.config({});
connectDB();

const app = express();
const PORT = process.env.PORT || 3000;


app.use(cors({
    origin: 'http://localhost:5173',
    credentials: true
}));
app.use(cookieParser());


app.use("/api/v1/purchase/webhook", express.raw({ type: "application/json" }));


app.use(express.json());
app.use(express.urlencoded({ extended: true }));


app.use('/api/v1/media', mediaRoute);
app.use('/api/v1/user', userRoute);
app.use('/api/v1/course', courseRoute);
app.use('/api/v1/purchase', purchaseRoute);   
app.use('/api/v1/progress', courseProgressRoute);   

app.listen(PORT, () => {
    console.log(`Server is running on: ${PORT}`);
});