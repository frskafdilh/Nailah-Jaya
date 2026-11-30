import { Router } from "express";
import { authenticate } from "../middleware/authMiddleware.js";
import { me, update } from "../controllers/profileController.js";

const router = Router();

router.get("/", authenticate, me);
router.put("/", authenticate, update);

export default router;