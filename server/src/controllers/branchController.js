import {
  getBranches, getBranchById, createBranch, updateBranch, deleteBranch,
} from "../services/branchService.js";
import { validateBranch } from "../utils/validators.js";

function isValidId(id) {
  return /^\d+$/.test(id);
}

export async function list(req, res, next) {
  try {
    const onlyActive = !(req.query.all === "true" && req.user?.role === "admin");
    const data = await getBranches({ onlyActive });
    res.json({ success: true, message: "Daftar cabang", data });
  } catch (err) { next(err); }
}

export async function detail(req, res, next) {
  try {
    if (!isValidId(req.params.id))
      return res.status(400).json({ success: false, message: "ID tidak valid" });
    const branch = await getBranchById(req.params.id);
    if (!branch) return res.status(404).json({ success: false, message: "Cabang tidak ditemukan" });
    res.json({ success: true, message: "Detail cabang", data: branch });
  } catch (err) { next(err); }
}

export async function create(req, res, next) {
  try {
    const errors = validateBranch(req.body);
    if (errors.length) return res.status(400).json({ success: false, message: errors.join(", ") });
    const data = await createBranch(req.body);
    res.status(201).json({ success: true, message: "Cabang dibuat", data });
  } catch (err) { next(err); }
}

export async function update(req, res, next) {
  try {
    if (!isValidId(req.params.id))
      return res.status(400).json({ success: false, message: "ID tidak valid" });
    const errors = validateBranch(req.body, true);
    if (errors.length) return res.status(400).json({ success: false, message: errors.join(", ") });
    const data = await updateBranch(req.params.id, req.body);
    if (!data) return res.status(404).json({ success: false, message: "Cabang tidak ditemukan" });
    res.json({ success: true, message: "Cabang diperbarui", data });
  } catch (err) { next(err); }
}

export async function remove(req, res, next) {
  try {
    if (!isValidId(req.params.id))
      return res.status(400).json({ success: false, message: "ID tidak valid" });
    const deleted = await deleteBranch(req.params.id);
    if (!deleted) return res.status(404).json({ success: false, message: "Cabang tidak ditemukan" });
    res.json({ success: true, message: "Cabang dihapus" });
  } catch (err) { next(err); }
}