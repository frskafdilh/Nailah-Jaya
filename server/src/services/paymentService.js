
import pool from "../config/database.js";

export async function getPayments({
  registration_id,
  verification_status,
  student_id,
}) {
  let sql = `
    SELECT
      p.id,
      p.amount,
      p.payment_type,
      p.payment_status,
      p.notes,
      p.paid_at,
      p.verification_status,
      p.verified_at,
      p.registration_id,
      v.name AS verified_by_name,
      u.name AS student_name,
      u.email AS student_email,
      b.name AS branch_name,
      pkg.name AS package_name,
      pkg.price AS package_price,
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
    SELECT
      p.id,
      p.amount,
      p.payment_type,
      p.payment_status,
      p.notes,
      p.paid_at,
      p.verification_status,
      p.verified_at,
      p.registration_id,
      v.name AS verified_by_name,
      pkg.name AS package_name,
      pkg.price AS package_price,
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
    `SELECT *
     FROM payments
     WHERE registration_id = $1
     ORDER BY paid_at ASC`,
    [registrationId]
  );

  const payments = paymentsResult.rows;

  const regResult = await pool.query(
    `SELECT
       r.id,
       r.status,
       p.price AS package_price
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
    .filter(
      (payment) =>
        payment.verification_status === "terverifikasi"
    )
    .reduce(
      (total, payment) => total + Number(payment.amount),
      0
    );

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
    payments,
  };
}

export async function createPayment(registrationId, data, studentId) {
  const { amount, payment_type, notes } = data;

  const client = await pool.connect();
  let transactionStarted = false;

  try {
    await client.query("BEGIN");
    transactionStarted = true;

    // Mengunci pendaftaran agar tidak ada transaksi
    // pembayaran ganda secara bersamaan.
    const regResult = await client.query(
      `SELECT
         r.id,
         r.status,
         r.student_id,
         pkg.price AS package_price
       FROM registrations r
       JOIN packages pkg ON r.package_id = pkg.id
       WHERE r.id = $1
       FOR UPDATE OF r`,
      [registrationId]
    );

    if (regResult.rows.length === 0) {
      const e = new Error("Pendaftaran tidak ditemukan");
      e.status = 404;
      throw e;
    }

    const reg = regResult.rows[0];

    if (Number(reg.student_id) !== Number(studentId)) {
      const e = new Error(
        "Anda tidak memiliki akses ke pendaftaran ini"
      );
      e.status = 403;
      throw e;
    }

    if (reg.status !== "diterima") {
      const e = new Error(
        "Pembayaran hanya bisa dilakukan untuk pendaftaran yang sudah diterima"
      );
      e.status = 400;
      throw e;
    }

    const paymentAmount = Number(amount);
    const packagePrice = Number(reg.package_price);

    if (
      !Number.isFinite(paymentAmount) ||
      paymentAmount <= 0
    ) {
      const e = new Error(
        "Jumlah pembayaran harus lebih dari 0"
      );
      e.status = 400;
      throw e;
    }

    if (
      !Number.isFinite(packagePrice) ||
      packagePrice <= 0
    ) {
      const e = new Error("Harga paket tidak valid");
      e.status = 400;
      throw e;
    }

    if (!["transfer", "tunai"].includes(payment_type)) {
      const e = new Error(
        "Metode pembayaran harus transfer atau tunai"
      );
      e.status = 400;
      throw e;
    }

    // Menghitung pembayaran yang sudah diverifikasi
    // sekaligus memeriksa transaksi yang masih pending.
    const existingPayments = await client.query(
      `SELECT
         COALESCE(
           SUM(amount) FILTER (
             WHERE verification_status = 'terverifikasi'
           ),
           0
         ) AS total_verified,
         COUNT(*) FILTER (
           WHERE verification_status = 'pending'
         ) AS pending_count
       FROM payments
       WHERE registration_id = $1`,
      [registrationId]
    );

    const totalVerified = Number(
      existingPayments.rows[0].total_verified
    );

    const pendingCount = Number(
      existingPayments.rows[0].pending_count
    );

    // Siswa harus menunggu verifikasi transaksi sebelumnya.
    if (pendingCount > 0) {
      const e = new Error(
        "Masih ada pembayaran yang menunggu verifikasi Admin"
      );
      e.status = 400;
      throw e;
    }

    const remaining = packagePrice - totalVerified;

    if (remaining <= 0) {
      const e = new Error("Tagihan sudah lunas");
      e.status = 400;
      throw e;
    }

    if (paymentAmount > remaining) {
      const e = new Error(
        `Jumlah pembayaran melebihi sisa tagihan (Rp ${remaining})`
      );
      e.status = 400;
      throw e;
    }

    // Menentukan jenis transaksi.
    let paymentStatus;

    if (totalVerified > 0) {
      paymentStatus = "pelunasan";
    } else if (paymentAmount >= packagePrice) {
      paymentStatus = "lunas";
    } else {
      paymentStatus = "dp";
    }

    const result = await client.query(
      `INSERT INTO payments (
         registration_id,
         amount,
         payment_type,
         payment_status,
         notes,
         verification_status
       )
       VALUES ($1, $2, $3, $4, $5, 'pending')
       RETURNING *`,
      [
        registrationId,
        paymentAmount,
        payment_type,
        paymentStatus,
        notes || null,
      ]
    );

    await client.query("COMMIT");
    transactionStarted = false;

    return result.rows[0];
  } catch (error) {
    if (transactionStarted) {
      await client.query("ROLLBACK");
    }

    throw error;
  } finally {
    client.release();
  }
}

export async function verifyPayment(
  paymentId,
  action,
  adminId,
  notes
) {
  if (!["terverifikasi", "ditolak"].includes(action)) {
    const e = new Error(
      "Action harus 'terverifikasi' atau 'ditolak'"
    );
    e.status = 400;
    throw e;
  }

  const client = await pool.connect();
  let transactionStarted = false;

  try {
    await client.query("BEGIN");
    transactionStarted = true;

    // Mengunci pendaftaran terkait agar dua transaksi
    // tidak diverifikasi bersamaan hingga melebihi harga paket.
    const paymentResult = await client.query(
      `SELECT
         p.id,
         p.registration_id,
         p.amount,
         p.verification_status,
         pkg.price AS package_price
       FROM payments p
       JOIN registrations r ON p.registration_id = r.id
       JOIN packages pkg ON r.package_id = pkg.id
       WHERE p.id = $1
       FOR UPDATE OF r`,
      [paymentId]
    );

    if (paymentResult.rows.length === 0) {
      const e = new Error("Pembayaran tidak ditemukan");
      e.status = 404;
      throw e;
    }

    const payment = paymentResult.rows[0];

    if (payment.verification_status !== "pending") {
      const e = new Error(
        "Pembayaran ini sudah diproses dan tidak dapat diverifikasi ulang"
      );
      e.status = 409;
      throw e;
    }

    if (action === "terverifikasi") {
      const totalResult = await client.query(
        `SELECT COALESCE(SUM(amount), 0) AS total
         FROM payments
         WHERE registration_id = $1
           AND verification_status = 'terverifikasi'`,
        [payment.registration_id]
      );

      const totalVerified = Number(totalResult.rows[0].total);
      const packagePrice = Number(payment.package_price);
      const paymentAmount = Number(payment.amount);

      if (totalVerified + paymentAmount > packagePrice) {
        const e = new Error(
          "Pembayaran tidak dapat diverifikasi karena total pembayaran melebihi harga paket"
        );
        e.status = 400;
        throw e;
      }
    }

    const result = await client.query(
      `UPDATE payments
       SET
         verification_status = $1,
         verified_at = CASE
           WHEN $1 = 'terverifikasi' THEN NOW()
           ELSE NULL
         END,
         verified_by = $2,
         notes = CASE
           WHEN $3 IS NULL OR BTRIM($3) = '' THEN notes
           ELSE CONCAT_WS(E'\\n', NULLIF(notes, ''), $3)
         END
       WHERE id = $4
         AND verification_status = 'pending'
       RETURNING *`,
      [
        action,
        adminId,
        notes || null,
        paymentId,
      ]
    );

    if (result.rows.length === 0) {
      const e = new Error(
        "Pembayaran sudah diproses oleh Admin lain"
      );
      e.status = 409;
      throw e;
    }

    await client.query("COMMIT");
    transactionStarted = false;

    return result.rows[0];
  } catch (error) {
    if (transactionStarted) {
      await client.query("ROLLBACK");
    }

    throw error;
  } finally {
    client.release();
  }
}
