import pool from "../config/database.js";

export async function getSchedules({ status, instructor_id, schedule_date, branch_id }) {
    let sql = `
    SELECT s.id, s.title, s.notes, s.schedule_date, s.start_time, s.end_time, s.status,
            s.registration_id, s.instructor_id, s.branch_id, s.created_at,
            i.name AS instructor_name,
            b.name AS branch_name,
            u.name AS student_name,
            p.name AS package_name
    FROM schedules s
    LEFT JOIN users i ON s.instructor_id = i.id
    LEFT JOIN branches b ON s.branch_id = b.id
    LEFT JOIN registrations r ON s.registration_id = r.id
    LEFT JOIN users u ON r.student_id = u.id
    LEFT JOIN packages p ON r.package_id = p.id
    `;

    const conditions = [];
    const values = [];

    if (status) {
    values.push(status);
    conditions.push(`s.status = $${values.length}`);
    }
    if (instructor_id) {
    values.push(instructor_id);
    conditions.push(`s.instructor_id = $${values.length}`);
    }
    if (schedule_date) {
    values.push(schedule_date);
    conditions.push(`s.schedule_date = $${values.length}`);
    }
    if (branch_id) {
    values.push(branch_id);
    conditions.push(`s.branch_id = $${values.length}`);
    }

    if (conditions.length > 0) {
    sql += " WHERE " + conditions.join(" AND ");
    }

    sql += " ORDER BY s.schedule_date ASC, s.start_time ASC";

    const result = await pool.query(sql, values);
    return result.rows;
}

export async function getSchedulesForStudent(studentId) {
    const sql = `
    SELECT s.id, s.title, s.notes, s.schedule_date, s.start_time, s.end_time, s.status,
            i.name AS instructor_name,
            b.name AS branch_name, b.address AS branch_address,
            p.name AS package_name
    FROM schedules s
    JOIN registrations r ON s.registration_id = r.id
    LEFT JOIN users i ON s.instructor_id = i.id
    LEFT JOIN branches b ON s.branch_id = b.id
    LEFT JOIN packages p ON r.package_id = p.id
    WHERE r.student_id = $1
    ORDER BY s.schedule_date ASC, s.start_time ASC
    `;
    const result = await pool.query(sql, [studentId]);
    return result.rows;
}
export async function getScheduleById(id) {
    const sql = `
    SELECT s.*,
            i.name AS instructor_name,
            b.name AS branch_name,
            u.name AS student_name,
            p.name AS package_name
    FROM schedules s
    LEFT JOIN users i ON s.instructor_id = i.id
    LEFT JOIN branches b ON s.branch_id = b.id
    LEFT JOIN registrations r ON s.registration_id = r.id
    LEFT JOIN users u ON r.student_id = u.id
    LEFT JOIN packages p ON r.package_id = p.id
    WHERE s.id = $1
    `;
    const result = await pool.query(sql, [id]);
    return result.rows[0];
}

async function checkInstructorConflict(instructorId, scheduleDate, startTime, endTime, excludeId = null) {

    let sql = `
    SELECT id, start_time, end_time, title
    FROM schedules
    WHERE instructor_id = $1
        AND schedule_date = $2
        AND status != 'dibatalkan'
        AND start_time < $4
        AND $3 < end_time
    `;
    const values = [instructorId, scheduleDate, startTime, endTime];

    if (excludeId) {
    sql += ` AND id != $5`;
    values.push(excludeId);
    }

    const result = await pool.query(sql, values);
  return result.rows[0]; // null kalau tidak bentrok
}

export async function createSchedule(data) {
    const { title, registration_id, instructor_id, branch_id, schedule_date, start_time, end_time, notes } = data;

    const instrCheck = await pool.query(
    "SELECT id, role FROM users WHERE id = $1",
    [instructor_id]
    );
    if (instrCheck.rows.length === 0) {
    const e = new Error("Instruktur tidak ditemukan");
    e.status = 404;
    throw e;
    }
    if (instrCheck.rows[0].role !== "admin") {
    const e = new Error("Instruktur harus memiliki role admin");
    e.status = 400;
    throw e;
    }

    const regCheck = await pool.query(
    "SELECT id, status FROM registrations WHERE id = $1",
    [registration_id]
    );
    if (regCheck.rows.length === 0) {
    const e = new Error("Pendaftaran tidak ditemukan");
    e.status = 404;
    throw e;
    }
    if (regCheck.rows[0].status !== "diterima") {
    const e = new Error("Jadwal hanya bisa dibuat untuk pendaftaran yang sudah diterima");
    e.status = 400;
    throw e;
    }

    const conflict = await checkInstructorConflict(instructor_id, schedule_date, start_time, end_time);
    if (conflict) {
    const e = new Error(
        `Jadwal bentrok dengan "${conflict.title || "Jadwal lain"}" pada jam ${conflict.start_time} - ${conflict.end_time}. Silakan pilih waktu atau instruktur lain.`
    );
    e.status = 409;
    throw e;
    }

    const result = await pool.query(
    `INSERT INTO schedules (title, registration_id, instructor_id, branch_id, schedule_date, start_time, end_time, notes, status)
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, 'terjadwal')
     RETURNING *`,
    [title || null, registration_id, instructor_id, branch_id, schedule_date, start_time, end_time, notes || null]
    );
    return result.rows[0];
}

export async function updateSchedule(id, data) {
    const existing = await getScheduleById(id);
    if (!existing) {
    const e = new Error("Jadwal tidak ditemukan");
    e.status = 404;
    throw e;
    }

    const { title, instructor_id, schedule_date, start_time, end_time, notes, status } = data;
    const newInstructor = instructor_id ?? existing.instructor_id;
    const newDate = schedule_date ?? existing.schedule_date;
    const newStart = start_time ?? existing.start_time;
    const newEnd = end_time ?? existing.end_time;

    if (instructor_id || schedule_date || start_time || end_time) {
    const conflict = await checkInstructorConflict(newInstructor, newDate, newStart, newEnd, id);
    if (conflict) {
        const e = new Error(
        `Jadwal bentrok dengan "${conflict.title || "Jadwal lain"}" pada jam ${conflict.start_time} - ${conflict.end_time}.`
        );
        e.status = 409;
        throw e;
    }
    }

    const allowed = ["title", "instructor_id", "schedule_date", "start_time", "end_time", "notes", "status"];
    const fields = [];
    const values = [];

    for (const key of allowed) {
    if (data[key] !== undefined) {
        values.push(data[key]);
        fields.push(`${key} = $${values.length}`);
    }
    }

    if (fields.length === 0) {
    const e = new Error("Tidak ada data yang diubah");
    e.status = 400;
    throw e;
    }

    values.push(id);
    const result = await pool.query(
    `UPDATE schedules SET ${fields.join(", ")} WHERE id = $${values.length} RETURNING *`,
    values
    );
    return result.rows[0];
}

export async function deleteSchedule(id) {
    const result = await pool.query(
    "DELETE FROM schedules WHERE id = $1 RETURNING id",
    [id]
    );
    return result.rows[0];
}