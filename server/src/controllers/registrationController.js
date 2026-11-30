import {
    createRegistration, getRegistrationsByStudent, listRegistrations,
    getRegistrationById, updateRegistrationStatus, cancelOwnRegistration,
} from "../services/registrationService.js";
import {
    validateRegistration, validateStatusUpdate, REGISTRATION_STATUSES,
} from "../utils/operationalValidators.js";

function isValidId(id) {
    return /^\d+$/.test(id);
}

export async function create(req, res, next) {
    try {
    const errors = validateRegistration(req.body);
    if (errors.length) return res.status(400).json({ success: false, message: errors.join(", ") });

    const data = await createRegistration({
        studentId: req.user.id,
        package_id: Number(req.body.package_id),
        branch_id: Number(req.body.branch_id),
        notes: req.body.notes,
    });
    res.status(201).json({
        success: true,
        message: "Pendaftaran berhasil dikirim, menunggu konfirmasi",
        data,
    });
    } catch (err) { next(err); }
}

export async function mine(req, res, next) {
    try {
    const data = await getRegistrationsByStudent(req.user.id);
    res.json({ success: true, message: "Pendaftaran saya", data });
    } catch (err) { next(err); }
}

export async function list(req, res, next) {
    try {
    const { status, branch_id, search } = req.query;
    if (status && !REGISTRATION_STATUSES.includes(status))
        return res.status(400).json({ success: false, message: "Status filter tidak valid" });
    if (branch_id && !isValidId(branch_id))
        return res.status(400).json({ success: false, message: "branch_id tidak valid" });

    const page = Math.max(parseInt(req.query.page) || 1, 1);
    const limit = Math.min(Math.max(parseInt(req.query.limit) || 20, 1), 100);

    const { rows, meta } = await listRegistrations({
        status, branch_id: branch_id ? Number(branch_id) : undefined, search, page, limit,
    });
    res.json({ success: true, message: "Daftar pendaftaran", data: rows, meta });
    } catch (err) { next(err); }
}

export async function detail(req, res, next) {
    try {
    if (!isValidId(req.params.id))
        return res.status(400).json({ success: false, message: "ID tidak valid" });

    const data = await getRegistrationById(req.params.id);
    if (!data) return res.status(404).json({ success: false, message: "Pendaftaran tidak ditemukan" });

    if (req.user.role !== "admin" && data.student_id !== req.user.id)
        return res.status(403).json({ success: false, message: "Anda tidak memiliki akses" });

    res.json({ success: true, message: "Detail pendaftaran", data });
    } catch (err) { next(err); }
}

export async function updateStatus(req, res, next) {
    try {
    if (!isValidId(req.params.id))
        return res.status(400).json({ success: false, message: "ID tidak valid" });
    const errors = validateStatusUpdate(req.body);
    if (errors.length) return res.status(400).json({ success: false, message: errors.join(", ") });

    const data = await updateRegistrationStatus(req.params.id, req.body.status, req.body.notes);
    if (!data) return res.status(404).json({ success: false, message: "Pendaftaran tidak ditemukan" });
    res.json({ success: true, message: "Status pendaftaran diperbarui", data });
    } catch (err) { next(err); }
}

export async function cancel(req, res, next) {
    try {
    if (!isValidId(req.params.id))
        return res.status(400).json({ success: false, message: "ID tidak valid" });

    const data = await cancelOwnRegistration(req.params.id, req.user.id);
    if (!data) return res.status(404).json({ success: false, message: "Pendaftaran tidak ditemukan" });
    res.json({ success: true, message: "Pendaftaran dibatalkan", data });
    } catch (err) { next(err); }
}