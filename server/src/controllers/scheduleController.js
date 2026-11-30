import {
    getSchedules, getSchedulesForStudent, getScheduleById,
    createSchedule, updateSchedule, deleteSchedule,
} from "../services/scheduleService.js";
import { validateSchedule, validateFilters } from "../utils/operationalValidators.js";

function isValidId(id) {
    return /^\d+$/.test(id);
}

export async function list(req, res, next) {
    try {
    const errors = validateFilters(req.query, ["instructor_id", "branch_id"], ["schedule_date"]);
    if (errors.length) return res.status(400).json({ success: false, message: errors.join(", ") });

    const data = await getSchedules(req.query);
    res.json({ success: true, message: "Daftar jadwal", data });
    } catch (err) { next(err); }
}

export async function listMy(req, res, next) {
    try {
    const data = await getSchedulesForStudent(req.user.id);
    res.json({ success: true, message: "Jadwal saya", data });
    } catch (err) { next(err); }
}

export async function detail(req, res, next) {
    try {
    if (!isValidId(req.params.id))
        return res.status(400).json({ success: false, message: "ID tidak valid" });

    const schedule = await getScheduleById(req.params.id);
    if (!schedule)
        return res.status(404).json({ success: false, message: "Jadwal tidak ditemukan" });

    if (req.user.role === "siswa") {
        const mySchedules = await getSchedulesForStudent(req.user.id);
        const allowed = mySchedules.some(s => s.id === schedule.id);
        if (!allowed)
        return res.status(403).json({ success: false, message: "Anda tidak memiliki akses" });
    }

    res.json({ success: true, message: "Detail jadwal", data: schedule });
    } catch (err) { next(err); }
}

export async function create(req, res, next) {
    try {
    const errors = validateSchedule(req.body);
    if (errors.length)
        return res.status(400).json({ success: false, message: errors.join(", ") });

    const data = await createSchedule(req.body);
    res.status(201).json({ success: true, message: "Jadwal berhasil dibuat", data });
    } catch (err) { next(err); }
}

export async function update(req, res, next) {
    try {
    if (!isValidId(req.params.id))
        return res.status(400).json({ success: false, message: "ID tidak valid" });

    const errors = validateSchedule(req.body, true);
    if (errors.length)
        return res.status(400).json({ success: false, message: errors.join(", ") });

    const data = await updateSchedule(req.params.id, req.body);
    res.json({ success: true, message: "Jadwal diperbarui", data });
    } catch (err) { next(err); }
}

export async function remove(req, res, next) {
    try {
    if (!isValidId(req.params.id))
        return res.status(400).json({ success: false, message: "ID tidak valid" });

    const deleted = await deleteSchedule(req.params.id);
    if (!deleted)
        return res.status(404).json({ success: false, message: "Jadwal tidak ditemukan" });

    res.json({ success: true, message: "Jadwal dihapus" });
    } catch (err) { next(err); }
}