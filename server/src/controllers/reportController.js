import { getDashboardSummary } from "../services/reportService.js";

export async function getSummary(req, res, next) {
    try {
    const data = await getDashboardSummary();
    res.json({ success: true, message: "Ringkasan dashboard berhasil diambil", data });
    } catch (err) { next(err); }
}