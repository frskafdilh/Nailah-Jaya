import { Router } from "express";
import { authenticate, authorize, optionalAuth } from "../middleware/authMiddleware.js";
import { list, detail, create, update, remove } from "../controllers/packageController.js";

const router = Router();

// Publik
router.get("/", optionalAuth, list);
router.get("/:id", detail);

// Hanya admin
router.post("/", authenticate, authorize("admin"), create);
router.put("/:id", authenticate, authorize("admin"), update);
router.delete("/:id", authenticate, authorize("admin"), remove);

export default router;