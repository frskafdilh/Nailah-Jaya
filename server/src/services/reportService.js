import pool from "../config/database.js";

export async function getDashboardSummary() {
    const revenueResult = await pool.query(
    `SELECT COALESCE(SUM(amount), 0) AS total_revenue 
        FROM payments 
        WHERE verification_status = 'terverifikasi'`
    );
    const totalRevenue = Number(revenueResult.rows[0].total_revenue);

    const studentsResult = await pool.query(
    `SELECT COUNT(DISTINCT student_id) AS total_students 
        FROM registrations 
        WHERE status = 'diterima'`
    );
    const totalStudents = Number(studentsResult.rows[0].total_students);

    const recentRegsResult = await pool.query(
    `SELECT r.id, r.status, r.registered_at,
            u.name AS student_name, p.name AS package_name, b.name AS branch_name
        FROM registrations r
        JOIN users u ON r.student_id = u.id
        JOIN packages p ON r.package_id = p.id
        JOIN branches b ON r.branch_id = b.id
        ORDER BY r.registered_at DESC
        LIMIT 5`
    );

    const todaySchedulesResult = await pool.query(
    `SELECT s.id, s.title, s.start_time, s.end_time, s.status,
            i.name AS instructor_name, b.name AS branch_name,
            u.name AS student_name
        FROM schedules s
        JOIN registrations r ON s.registration_id = r.id
        LEFT JOIN users i ON s.instructor_id = i.id
        LEFT JOIN branches b ON s.branch_id = b.id
        LEFT JOIN users u ON r.student_id = u.id
        WHERE s.schedule_date = (NOW() AT TIME ZONE 'Asia/Jakarta')::date
        ORDER BY s.start_time ASC`
    );

    return {
    total_revenue: totalRevenue,
    total_students: totalStudents,
    recent_registrations: recentRegsResult.rows,
    today_schedules: todaySchedulesResult.rows,
    };
}