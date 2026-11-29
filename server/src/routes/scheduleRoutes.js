import { Router } from "express";
import { authenticate, authorize } from "../middleware/authMiddleware.js";
import { list, listMy, detail, create, update, remove } from "../controllers/scheduleController.js";

const router = Router();

router.get("/my", authenticate, authorize("siswa"), listMy);
router.get("/", authenticate, authorize("admin"), list);
router.get("/:id", authenticate, detail);
router.post("/", authenticate, authorize("admin"), create);
router.put("/:id", authenticate, authorize("admin"), update);
router.delete("/:id", authenticate, authorize("admin"), remove);

export default router;