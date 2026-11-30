import { Router } from "express";
import { authenticate, authorize } from "../middleware/authMiddleware.js";
import { record, historyMy, list } from "../controllers/attendanceController.js";

const router = Router();

router.get("/my", authenticate, authorize("siswa"), historyMy);

router.post("/", authenticate, authorize("admin"), record);
router.get("/", authenticate, authorize("admin"), list);

export default router;