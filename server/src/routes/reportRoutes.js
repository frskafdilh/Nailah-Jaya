import { Router } from "express";
import { authenticate, authorize } from "../middleware/authMiddleware.js";
import { getSummary } from "../controllers/reportController.js";

const router = Router();

router.get("/summary", authenticate, authorize("admin"), getSummary);

export default router;