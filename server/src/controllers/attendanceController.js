import {
    recordAttendance, getAttendanceHistoryForStudent, getAllAttendance,
} from "../services/attendanceService.js";
import { validateFilters } from "../utils/operationalValidators.js";


function isValidId(id) {
    return /^\d+$/.test(id);
}

export async function record(req, res, next) {
    try {
    const { schedule_id, student_id, status, notes } = req.body;

    if (!isValidId(schedule_id) || !isValidId(student_id)) {
        return res.status(400).json({ success: false, message: "ID jadwal dan siswa harus angka valid" });
    }

    const validStatuses = ["hadir", "izin", "sakit", "alpha"];
    if (!validStatuses.includes(status)) {
        return res.status(400).json({ success: false, message: "Status harus: hadir, izin, sakit, atau alpha" });
    }

    const data = await recordAttendance({ schedule_id, student_id, status, notes });
    res.status(201).json({ success: true, message: "Absensi berhasil dicatat", data });
    } catch (err) { next(err); }
}

export async function historyMy(req, res, next) {
    try {
    const data = await getAttendanceHistoryForStudent(req.user.id);
    res.json({ success: true, message: "Riwayat absensi saya", data });
    } catch (err) { next(err); }
}

export async function list(req, res, next) {
    try {
    const errors = validateFilters(req.query, ["schedule_id", "student_id"]);
    if (errors.length) return res.status(400).json({ success: false, message: errors.join(", ") });

    const data = await getAllAttendance(req.query);
    res.json({ success: true, message: "Daftar absensi", data });
    } catch (err) { next(err); }
}