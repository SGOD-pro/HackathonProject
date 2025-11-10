import express from 'express'
import dotenv from 'dotenv';
import connectDB from './config/db.js';
import cors from 'cors'
import morgan from 'morgan';

import cookieParser from 'cookie-parser'
dotenv.config();
connectDB();


const app = express();
const PORT = 8080;

app.use(cors({
  origin: ["http://localhost:5173","http://10.5.157.124:5173"],
  credentials: true,
  methods: ["GET", "POST", "PUT", "DELETE"],
}));


app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(cookieParser());
app.use(morgan('dev'))



app.get('/', (req, res) => {
  res.send('API is running...');
});


import auth from "./router/auth.js"
import dashboardRoutes from "./router/dashboard.js";
import adminRoutes from "./router/admin.js";
import attendanceRoutes from "./router/attendance.js";
import curriculumRoutes from "./router/curriculum.js";
import chatRoute from "./router/chat.js";

app.use("/api/v1/auth", auth)
app.use("/api/v1/dashboard", dashboardRoutes);
app.use("/api/v1/admin", adminRoutes);
app.use("/api/v1/attendance", attendanceRoutes);
app.use("/api/v1/curriculum", curriculumRoutes);
app.use("/api/v1/chat", chatRoute);





















app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
