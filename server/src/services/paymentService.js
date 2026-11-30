import pool from "../config/database.js";

export async function getPayments({ registration_id, verification_status, student_id }) {
    let sql = `
    SELECT p.id, p.amount, p.payment_type, p.payment_status, p.notes, p.paid_at,
            p.verification_status, p.verified_at, p.registration_id,
            v.name AS verified_by_name,
            u.name AS student_name, u.email AS student_email,
            b.name AS branch_name,
            pkg.name AS package_name, pkg.price AS package_price,
            r.status AS registration_status
    FROM payments p
    JOIN registrations r ON p.registration_id = r.id
    JOIN users u ON r.student_id = u.id
    JOIN packages pkg ON r.package_id = pkg.id
    JOIN branches b ON r.branch_id = b.id
    LEFT JOIN users v ON p.verified_by = v.id
    `;

    const conditions = [];
    const values = [];

    if (registration_id) {
    values.push(registration_id);
    conditions.push(`p.registration_id = $${values.length}`);
    }
    if (verification_status) {
    values.push(verification_status);
    conditions.push(`p.verification_status = $${values.length}`);
    }
    if (student_id) {
    values.push(student_id);
    conditions.push(`r.student_id = $${values.length}`);
    }

    if (conditions.length > 0) {
    sql += " WHERE " + conditions.join(" AND ");
    }

    sql += " ORDER BY p.paid_at DESC";

    const result = await pool.query(sql, values);
    return result.rows;
}

export async function getPaymentsForStudent(studentId) {
    const sql = `
    SELECT p.id, p.amount, p.payment_type, p.payment_status, p.notes, p.paid_at,
            p.verification_status, p.verified_at,
            v.name AS verified_by_name,
            pkg.name AS package_name, pkg.price AS package_price,
            r.status AS registration_status
    FROM payments p
    JOIN registrations r ON p.registration_id = r.id
    JOIN packages pkg ON r.package_id = pkg.id
    LEFT JOIN users v ON p.verified_by = v.id
    WHERE r.student_id = $1
    ORDER BY p.paid_at DESC
    `;
    const result = await pool.query(sql, [studentId]);
    return result.rows;
}

export async function getPaymentSummaryForRegistration(registrationId) {
    const paymentsResult = await pool.query(
    `SELECT * FROM payments WHERE registration_id = $1 ORDER BY paid_at ASC`,
    [registrationId]
    );
    const payments = paymentsResult.rows;

    const regResult = await pool.query(
    `SELECT r.id, r.status, p.price AS package_price
        FROM registrations r
        JOIN packages p ON r.package_id = p.id
        WHERE r.id = $1`,
    [registrationId]
    );

    if (regResult.rows.length === 0) {
    const e = new Error("Pendaftaran tidak ditemukan");
    e.status = 404;
    throw e;
    }

    const reg = regResult.rows[0];
    const packagePrice = Number(reg.package_price);

    const totalVerified = payments
    .filter(p => p.verification_status === "terverifikasi")
    .reduce((sum, p) => sum + Number(p.amount), 0);

    let paymentStatus = "belum_bayar";
    if (totalVerified >= packagePrice) {
    paymentStatus = "lunas";
    } else if (totalVerified > 0) {
    paymentStatus = "dp";
    }

    return {
    registration_id: registrationId,
    package_price: packagePrice,
    total_verified: totalVerified,
    remaining: Math.max(0, packagePrice - totalVerified),
    payment_status: paymentStatus,
    payments: payments,
    };
}

export async function createPayment(registrationId, data, studentId) {
    const { amount, payment_type, notes } = data;

  // 1. Cek pendaftaran ada dan milik siswa ini
    const regResult = await pool.query(
    `SELECT r.id, r.status, r.student_id, p.price AS package_price
        FROM registrations r
        JOIN packages p ON r.package_id = p.id
        WHERE r.id = $1`,
    [registrationId]
    );

    if (regResult.rows.length === 0) {
    const e = new Error("Pendaftaran tidak ditemukan");
    e.status = 404;
    throw e;
    }

    const reg = regResult.rows[0];

    if (reg.student_id !== studentId) {
    const e = new Error("Anda tidak memiliki akses ke pendaftaran ini");
    e.status = 403;
    throw e;
    }

    if (reg.status !== "diterima") {
    const e = new Error("Pembayaran hanya bisa dilakukan untuk pendaftaran yang sudah diterima");
    e.status = 400;
    throw e;
    }

  // 2. Hitung total terverifikasi SEBELUMNYA
    const existingPayments = await pool.query(
    `SELECT COALESCE(SUM(amount), 0) AS total
        FROM payments
        WHERE registration_id = $1 AND verification_status = 'terverifikasi'`,
    [registrationId]
    );
    const totalVerified = Number(existingPayments.rows[0].total);
    const packagePrice = Number(reg.package_price);

  // Poin 4: Cek SISA TAGIHAN (bukan harga paket penuh)
    const remaining = packagePrice - totalVerified;
    if (remaining <= 0) {
    const e = new Error("Pendaftaran ini sudah lunas");
    e.status = 400;
    throw e;
    }
    if (Number(amount) > remaining) {
    const e = new Error(`Jumlah pembayaran melebihi sisa tagihan (Rp ${remaining})`);
    e.status = 400;
    throw e;
    }

  // 3. Tentukan payment_status
    let payment_status;
    if (totalVerified + Number(amount) >= packagePrice) {
    payment_status = "lunas";
    } else if (totalVerified > 0) {
    payment_status = "pelunasan";
    } else {
    payment_status = "dp";
    }

  // 4. Insert pembayaran baru
    const result = await pool.query(
    `INSERT INTO payments (registration_id, amount, payment_type, payment_status, notes, verification_status)
        VALUES ($1, $2, $3, $4, $5, 'pending')
     RETURNING *`,
    [registrationId, amount, payment_type || "tunai", payment_status, notes || null]
    );

    return result.rows[0];
}

export async function verifyPayment(paymentId, action, adminId, notes) {
    if (!["terverifikasi", "ditolak"].includes(action)) {
    const e = new Error("Action harus 'terverifikasi' atau 'ditolak'");
    e.status = 400;
    throw e;
    }

    const result = await pool.query(
    `UPDATE payments
        SET verification_status = $1, verified_at = NOW(), verified_by = $2, notes = COALESCE($3, notes)
        WHERE id = $4
     RETURNING *`,
    [action, adminId, notes || null, paymentId]
    );

    if (result.rows.length === 0) {
    const e = new Error("Pembayaran tidak ditemukan");
    e.status = 404;
    throw e;
    }

    return result.rows[0];
}