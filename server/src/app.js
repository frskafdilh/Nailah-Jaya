import authRoutes from "./routes/authRoutes.js";
import express from "express";
import cors from "cors";
import pool from "./config/database.js";
import packageRoutes from "./routes/packageRoutes.js";
import branchRoutes from "./routes/branchRoutes.js";
import profileRoutes from "./routes/profileRoutes.js";
import userRoutes from "./routes/userRoutes.js";
import registrationRoutes from "./routes/registrationRoutes.js";
import scheduleRoutes from "./routes/scheduleRoutes.js";
import paymentRoutes from "./routes/paymentRoutes.js";
import attendanceRoutes from "./routes/attendanceRoutes.js";
import reportRoutes from "./routes/reportRoutes.js";
import { notFound, errorHandler } from "./middleware/errorMiddleware.js";

const app = express();

app.use(cors({ origin: process.env.CLIENT_URL }));
app.use(express.json());

app.get("/api/health", async (req, res) => {
  try {
    const result = await pool.query("SELECT NOW() AS waktu");
    res.json({
      success: true,
      message: "Server dan database aktif",
      data: { waktu: result.rows[0].waktu },
    });
  } catch (err) {
    console.error("Health check gagal:", err.message);
    res
      .status(500)
      .json({ success: false, message: "Database tidak terhubung" });
  }
});

app.use("/api/auth", authRoutes);

app.use("/api/packages", packageRoutes);

app.use("/api/branches", branchRoutes);

app.use("/api/profile", profileRoutes);

app.use("/api/users", userRoutes);

app.use("/api/registrations", registrationRoutes);

app.use("/api/schedules", scheduleRoutes);

app.use("/api/payments", paymentRoutes);

app.use("/api/attendance", attendanceRoutes);

app.use("/api/reports", reportRoutes);

app.use(notFound);
app.use(errorHandler);

export default app;