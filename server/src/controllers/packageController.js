import {
  getPackages, getPackageById, createPackage, updatePackage, deletePackage,
} from "../services/packageService.js";
import { validatePackage } from "../utils/validators.js";

function isValidId(id) {
  return /^\d+$/.test(id);
}

export async function list(req, res, next) {
  try {
    // publik hanya melihat paket aktif; admin boleh ?all=true
    const onlyActive = !(req.query.all === "true" && req.user?.role === "admin");
    const data = await getPackages({ onlyActive });
    res.json({ success: true, message: "Daftar paket", data });
  } catch (err) { next(err); }
}

export async function detail(req, res, next) {
  try {
    if (!isValidId(req.params.id))
      return res.status(400).json({ success: false, message: "ID tidak valid" });
    const pkg = await getPackageById(req.params.id);
    if (!pkg) return res.status(404).json({ success: false, message: "Paket tidak ditemukan" });
    res.json({ success: true, message: "Detail paket", data: pkg });
  } catch (err) { next(err); }
}

export async function create(req, res, next) {
  try {
    const errors = validatePackage(req.body);
    if (errors.length) return res.status(400).json({ success: false, message: errors.join(", ") });
    const data = await createPackage(req.body);
    res.status(201).json({ success: true, message: "Paket dibuat", data });
  } catch (err) { next(err); }
}

export async function update(req, res, next) {
  try {
    if (!isValidId(req.params.id))
      return res.status(400).json({ success: false, message: "ID tidak valid" });
    const errors = validatePackage(req.body, true);
    if (errors.length) return res.status(400).json({ success: false, message: errors.join(", ") });
    const data = await updatePackage(req.params.id, req.body);
    if (!data) return res.status(404).json({ success: false, message: "Paket tidak ditemukan" });
    res.json({ success: true, message: "Paket diperbarui", data });
  } catch (err) { next(err); }
}

export async function remove(req, res, next) {
  try {
    if (!isValidId(req.params.id))
      return res.status(400).json({ success: false, message: "ID tidak valid" });
    const deleted = await deletePackage(req.params.id);
    if (!deleted) return res.status(404).json({ success: false, message: "Paket tidak ditemukan" });
    res.json({ success: true, message: "Paket dihapus" });
  } catch (err) { next(err); }
}