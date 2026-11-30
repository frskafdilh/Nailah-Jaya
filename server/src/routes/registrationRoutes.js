import { Router } from "express";
import { authenticate, authorize } from "../middleware/authMiddleware.js";
import {
    create, mine, list, detail, updateStatus, cancel,
} from "../controllers/registrationController.js";

const router = Router();

router.post("/", authenticate, authorize("siswa"), create);
router.get("/me", authenticate, mine);          // letakkan SEBELUM "/:id"
router.put("/:id/cancel", authenticate, authorize("siswa"), cancel);

router.get("/", authenticate, authorize("admin"), list);
router.put("/:id/status", authenticate, authorize("admin"), updateStatus);

router.get("/:id", authenticate, detail);

export default router;