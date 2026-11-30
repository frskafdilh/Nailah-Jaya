import pool from "../config/database.js";

export async function recordAttendance({ schedule_id, student_id, status, notes }) {
  // 1. Validasi: apakah siswa terdaftar di jadwal ini?
    const checkReg = await pool.query(
    `SELECT r.id FROM registrations r 
        JOIN schedules s ON s.registration_id = r.id 
        WHERE s.id = $1 AND r.student_id = $2`,
    [schedule_id, student_id]
    );

    if (checkReg.rows.length === 0) {
    const e = new Error("Siswa tidak terdaftar pada jadwal ini");
    e.status = 400;
    throw e;
    }

    const result = await pool.query(
    `INSERT INTO attendance (schedule_id, student_id, status, notes, recorded_at)
        VALUES ($1, $2, $3, $4, NOW())
        ON CONFLICT (schedule_id, student_id) 
        DO UPDATE SET status = $3, notes = $4, recorded_at = NOW()
     RETURNING *`,
    [schedule_id, student_id, status, notes || null]
    );

    return result.rows[0];
}

export async function getAttendanceHistoryForStudent(studentId) {
    const sql = `
    SELECT a.id, a.status, a.notes, a.recorded_at,
            s.schedule_date, s.start_time, s.end_time, s.title AS schedule_title,
            i.name AS instructor_name,
            b.name AS branch_name,
            p.name AS package_name
    FROM attendance a
    JOIN schedules s ON a.schedule_id = s.id
    LEFT JOIN users i ON s.instructor_id = i.id
    LEFT JOIN branches b ON s.branch_id = b.id
    JOIN registrations r ON s.registration_id = r.id
    JOIN packages p ON r.package_id = p.id
    WHERE a.student_id = $1
    ORDER BY a.recorded_at DESC
    `;
    const result = await pool.query(sql, [studentId]);
    return result.rows;
}

export async function getAllAttendance({ schedule_id, student_id }) {
    let sql = `
    SELECT a.id, a.status, a.notes, a.recorded_at,
            s.schedule_date, s.title AS schedule_title,
            u.name AS student_name,
            i.name AS instructor_name,
            b.name AS branch_name
    FROM attendance a
    JOIN schedules s ON a.schedule_id = s.id
    JOIN users u ON a.student_id = u.id
    LEFT JOIN users i ON s.instructor_id = i.id
    LEFT JOIN branches b ON s.branch_id = b.id
    `;

    const conditions = [];
    const values = [];

    if (schedule_id) {
    values.push(schedule_id);
    conditions.push(`a.schedule_id = $${values.length}`);
    }
    if (student_id) {
    values.push(student_id);
    conditions.push(`a.student_id = $${values.length}`);
    }

    if (conditions.length > 0) {
    sql += " WHERE " + conditions.join(" AND ");
    }

    sql += " ORDER BY a.recorded_at DESC";

    const result = await pool.query(sql, values);
    return result.rows;
}