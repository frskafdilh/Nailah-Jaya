import pool from "../config/database.js";

const TRANSITIONS = {
    menunggu: ["diterima", "ditolak", "batal"],
    diterima: ["batal"],
    ditolak: [],
    batal: [],
};

function httpError(status, message) {
    const e = new Error(message);
    e.status = status;
    return e;
}

const SELECT_BASE = `
    SELECT r.id, r.student_id,
            u.name AS student_name, u.email AS student_email, u.phone AS student_phone,
            r.package_id, p.code AS package_code, p.name AS package_name,
            p.price::float AS package_price, p.duration_days,
            r.branch_id, b.name AS branch_name,
            r.status, r.is_access_blocked, r.notes, r.registered_at, r.updated_at
    FROM registrations r
    JOIN users u    ON u.id = r.student_id
    JOIN packages p ON p.id = r.package_id
    JOIN branches b ON b.id = r.branch_id`;

export async function getRegistrationById(id) {
    const result = await pool.query(`${SELECT_BASE} WHERE r.id = $1`, [id]);
    return result.rows[0];
}

export async function createRegistration({ studentId, package_id, branch_id, notes }) {
    const pkg = await pool.query("SELECT is_active FROM packages WHERE id = $1", [package_id]);
    if (!pkg.rows[0]) throw httpError(404, "Paket tidak ditemukan");
    if (!pkg.rows[0].is_active) throw httpError(400, "Paket sedang tidak tersedia");

    const branch = await pool.query("SELECT is_active FROM branches WHERE id = $1", [branch_id]);
    if (!branch.rows[0]) throw httpError(404, "Cabang tidak ditemukan");
    if (!branch.rows[0].is_active) throw httpError(400, "Cabang sedang tidak tersedia");

    const dup = await pool.query(
        `SELECT id FROM registrations
         WHERE student_id = $1 AND package_id = $2 AND status IN ('menunggu', 'diterima')`,
        [studentId, package_id]
    );
    if (dup.rows[0]) {
        throw httpError(409, "Anda sudah memiliki pendaftaran aktif untuk paket ini");
    }

    const inserted = await pool.query(
        `INSERT INTO registrations (student_id, package_id, branch_id, status, is_access_blocked, notes)
         VALUES ($1, $2, $3, 'diterima', false, $4) RETURNING id`,
        [studentId, package_id, branch_id, notes || null]
    );
    return getRegistrationById(inserted.rows[0].id);
}

export async function getRegistrationsByStudent(studentId) {
    const result = await pool.query(
        `${SELECT_BASE} WHERE r.student_id = $1 ORDER BY r.registered_at DESC`,
        [studentId]
    );

    const hasBlocked = result.rows.some(r => r.is_access_blocked === true);
    if (hasBlocked) {
        const e = new Error("Akses dashboard Anda diblokir oleh admin. Silakan hubungi admin untuk pelunasan.");
        e.status = 403;
        throw e;
    }

    return result.rows;
}

export async function listRegistrations({ status, branch_id, search, page, limit }) {
    const where = [];
    const params = [];

    if (status) {
        params.push(status);
        where.push(`r.status = $${params.length}`);
    }
    if (branch_id) {
        params.push(branch_id);
        where.push(`r.branch_id = $${params.length}`);
    }
    if (search) {
        params.push(`%${search}%`);
        where.push(`(u.name ILIKE $${params.length} OR u.email ILIKE $${params.length})`);
    }
    const whereSql = where.length ? `WHERE ${where.join(" AND ")}` : "";

    const count = await pool.query(
        `SELECT COUNT(*)::int AS total
         FROM registrations r JOIN users u ON u.id = r.student_id ${whereSql}`,
        params
    );

    const offset = (page - 1) * limit;
    const rows = await pool.query(
        `${SELECT_BASE} ${whereSql}
         ORDER BY r.registered_at DESC
         LIMIT $${params.length + 1} OFFSET $${params.length + 2}`,
        [...params, limit, offset]
    );

    return { rows: rows.rows, meta: { page, limit, total: count.rows[0].total } };
}

export async function updateRegistrationStatus(id, status, notes) {
    const current = await getRegistrationById(id);
    if (!current) return null;

    if (!TRANSITIONS[current.status].includes(status)) {
        throw httpError(
            409,
            `Status "${current.status}" tidak bisa diubah menjadi "${status}"`
        );
    }

    await pool.query(
        `UPDATE registrations
         SET status = $1, notes = COALESCE($2, notes), updated_at = NOW()
         WHERE id = $3`,
        [status, notes ?? null, id]
    );
    return getRegistrationById(id);
}

export async function cancelOwnRegistration(id, studentId) {
    const current = await getRegistrationById(id);
    if (!current || current.student_id !== studentId) return null;

    if (!["menunggu", "diterima"].includes(current.status)) {
        throw httpError(409, "Pendaftaran ini tidak bisa dibatalkan");
    }

    await pool.query(
        "UPDATE registrations SET status = 'batal', updated_at = NOW() WHERE id = $1",
        [id]
    );
    return getRegistrationById(id);
}