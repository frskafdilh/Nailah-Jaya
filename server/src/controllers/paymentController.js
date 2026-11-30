import {
    getPayments, getPaymentsForStudent, getPaymentSummaryForRegistration,
    createPayment, verifyPayment,
} from "../services/paymentService.js";
import { getRegistrationById } from "../services/registrationService.js";
import { validateFilters } from "../utils/operationalValidators.js";

function isValidId(id) {
    return /^\d+$/.test(id);
}

export async function list(req, res, next) {
    try {
    const errors = validateFilters(req.query, ["registration_id", "student_id"]);
    if (req.query.verification_status && !["pending", "terverifikasi", "ditolak"].includes(req.query.verification_status)) {
        errors.push("verification_status harus pending, terverifikasi, atau ditolak");
    }
    if (errors.length) return res.status(400).json({ success: false, message: errors.join(", ") });

    const data = await getPayments(req.query);
    res.json({ success: true, message: "Daftar pembayaran", data });
    } catch (err) { next(err); }
}

export async function listMy(req, res, next) {
    try {
    const data = await getPaymentsForStudent(req.user.id);
    res.json({ success: true, message: "Riwayat pembayaran saya", data });
    } catch (err) { next(err); }
}

export async function summaryByRegistration(req, res, next) {
    try {
    if (!isValidId(req.params.id))
        return res.status(400).json({ success: false, message: "ID pendaftaran tidak valid" });

    if (req.user.role === "siswa") {
        const reg = await getRegistrationById(req.params.id);
        if (!reg || reg.student_id !== req.user.id)
        return res.status(403).json({ success: false, message: "Anda tidak memiliki akses" });
    }

    const data = await getPaymentSummaryForRegistration(req.params.id);
    res.json({ success: true, message: "Ringkasan pembayaran", data });
    } catch (err) { next(err); }
}

export async function create(req, res, next) {
    try {
    const { registration_id, amount, payment_type, notes } = req.body;

    if (!isValidId(registration_id))
        return res.status(400).json({ success: false, message: "registration_id tidak valid" });

    const amt = Number(amount);
    if (!Number.isFinite(amt) || amt <= 0)
        return res.status(400).json({ success: false, message: "Jumlah pembayaran harus angka lebih dari 0" });

    if (payment_type && !["tunai", "transfer"].includes(payment_type))
        return res.status(400).json({ success: false, message: "payment_type harus 'tunai' atau 'transfer'" });

    const data = await createPayment(registration_id, { amount: amt, payment_type, notes }, req.user.id);
    res.status(201).json({
        success: true,
        message: "Pembayaran berhasil dicatat. Menunggu verifikasi admin.",
        data,
    });
    } catch (err) { next(err); }
}

export async function verify(req, res, next) {
    try {
    if (!isValidId(req.params.id))
        return res.status(400).json({ success: false, message: "ID pembayaran tidak valid" });

    const { action, notes } = req.body;
    const data = await verifyPayment(req.params.id, action, req.user.id, notes);

    res.json({
        success: true,
        message: action === "terverifikasi"
        ? "Pembayaran berhasil diverifikasi"
        : "Pembayaran ditolak",
        data,
    });
    } catch (err) { next(err); }
}