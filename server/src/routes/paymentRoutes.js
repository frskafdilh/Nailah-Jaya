import { Router } from "express";
import { authenticate, authorize } from "../middleware/authMiddleware.js";
import {
    list, listMy, summaryByRegistration, create, verify,
} from "../controllers/paymentController.js";

const router = Router();

router.get("/my", authenticate, authorize("siswa"), listMy);
router.post("/", authenticate, authorize("siswa"), create);
router.get("/registration/:id", authenticate, summaryByRegistration);
router.get("/", authenticate, authorize("admin"), list);
router.put("/:id/verify", authenticate, authorize("admin"), verify);

export default router;