import { listUsers, setUserActive } from "../services/userService.js";

export async function list(req, res, next) {
  try {
    const { role, search, is_active } = req.query;
    if (role && !["siswa", "admin"].includes(role))
      return res.status(400).json({ success: false, message: "role harus siswa atau admin" });
    if (is_active !== undefined && !["true", "false"].includes(is_active))
      return res.status(400).json({ success: false, message: "is_active harus true atau false" });

    const page = Math.max(parseInt(req.query.page) || 1, 1);
    const limit = Math.min(Math.max(parseInt(req.query.limit) || 20, 1), 100);
    const { rows, meta } = await listUsers({
      role, search, page, limit,
      is_active: is_active === undefined ? undefined : is_active === "true",
    });
    res.json({ success: true, message: "Daftar pengguna", data: rows, meta });
  } catch (err) { next(err); }
}

export async function setActive(req, res, next) {
  try {
    if (!/^\d+$/.test(req.params.id))
      return res.status(400).json({ success: false, message: "ID tidak valid" });
    if (typeof req.body.is_active !== "boolean")
      return res.status(400).json({ success: false, message: "is_active harus true atau false" });
    if (Number(req.params.id) === req.user.id && req.body.is_active === false)
      return res.status(400).json({ success: false, message: "Anda tidak dapat menonaktifkan akun sendiri" });

    const user = await setUserActive(req.params.id, req.body.is_active);
    if (!user) return res.status(404).json({ success: false, message: "Pengguna tidak ditemukan" });
    res.json({
      success: true,
      message: user.is_active ? "Akun diaktifkan" : "Akun dinonaktifkan",
      data: user,
    });
  } catch (err) { next(err); }
}