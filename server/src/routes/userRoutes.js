import { Router } from "express";
import { authenticate, authorize } from "../middleware/authMiddleware.js";
import { list, setActive } from "../controllers/userController.js";

const router = Router();

router.get("/", authenticate, authorize("admin"), list);
router.put("/:id/active", authenticate, authorize("admin"), setActive);

export default router;