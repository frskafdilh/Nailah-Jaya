import { getProfile, updateProfile } from "../services/profileService.js";
import { validateProfileUpdate } from "../utils/validators.js";

export async function me(req, res, next) {
  try {
    const user = await getProfile(req.user.id);
    if (!user) return res.status(404).json({ success: false, message: "Akun tidak ditemukan" });
    res.json({ success: true, message: "Profil", data: user });
  } catch (err) { next(err); }
}

export async function update(req, res, next) {
  try {
    const errors = validateProfileUpdate(req.body);
    if (errors.length) return res.status(400).json({ success: false, message: errors.join(", ") });
    const user = await updateProfile(req.user.id, req.body);
    if (!user) return res.status(404).json({ success: false, message: "Akun tidak ditemukan" });
    res.json({ success: true, message: "Profil diperbarui", data: user });
  } catch (err) { next(err); }
}