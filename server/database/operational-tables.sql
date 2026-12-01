CREATE TABLE IF NOT EXISTS registrations (
    id SERIAL PRIMARY KEY,
    student_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    package_id INT NOT NULL REFERENCES packages(id) ON DELETE RESTRICT,
    branch_id INT NOT NULL REFERENCES branches(id) ON DELETE RESTRICT,
    status VARCHAR(20) DEFAULT 'diterima' 
        CHECK (status IN ('menunggu', 'diterima', 'ditolak', 'batal')),
    is_access_blocked BOOLEAN DEFAULT FALSE, 
    notes TEXT,
    registered_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS schedules (
    id SERIAL PRIMARY KEY,
    registration_id INT NOT NULL REFERENCES registrations(id) ON DELETE CASCADE,
    instructor_id INT REFERENCES users(id) ON DELETE SET NULL,
    branch_id INT NOT NULL REFERENCES branches(id) ON DELETE RESTRICT,
    schedule_date DATE NOT NULL,
    start_time TIME NOT NULL,
    end_time TIME NOT NULL,
    title VARCHAR(100),
    notes TEXT,
    status VARCHAR(20) DEFAULT 'terjadwal'
        CHECK (status IN ('terjadwal', 'selesai', 'dibatalkan')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT chk_schedule_time CHECK (end_time > start_time)
);

CREATE TABLE IF NOT EXISTS payments (
    id SERIAL PRIMARY KEY,
    registration_id INT NOT NULL REFERENCES registrations(id) ON DELETE CASCADE,
    amount NUMERIC(12,2) NOT NULL CHECK (amount > 0),
    payment_type VARCHAR(20) CHECK (payment_type IN ('tunai', 'transfer')),
    payment_status VARCHAR(20) CHECK (payment_status IN ('dp', 'pelunasan', 'lunas')),
    verification_status VARCHAR(20) NOT NULL DEFAULT 'pending'
        CHECK (verification_status IN ('pending', 'terverifikasi', 'ditolak')),
    verified_at TIMESTAMPTZ,
    verified_by INT REFERENCES users(id) ON DELETE SET NULL,
    paid_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    notes TEXT
);

CREATE TABLE IF NOT EXISTS attendance (
    id SERIAL PRIMARY KEY,
    schedule_id INT NOT NULL REFERENCES schedules(id) ON DELETE CASCADE,
    student_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    status VARCHAR(20) CHECK (status IN ('hadir', 'izin', 'sakit', 'alpha')),
    notes TEXT,
    recorded_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE(schedule_id, student_id)
);

CREATE INDEX IF NOT EXISTS idx_reg_status      ON registrations(status);
CREATE INDEX IF NOT EXISTS idx_reg_student     ON registrations(student_id);
CREATE INDEX IF NOT EXISTS idx_sched_instr_day ON schedules(instructor_id, schedule_date);
CREATE INDEX IF NOT EXISTS idx_sched_reg       ON schedules(registration_id);
CREATE INDEX IF NOT EXISTS idx_pay_reg         ON payments(registration_id);
CREATE INDEX IF NOT EXISTS idx_pay_verif       ON payments(verification_status);
CREATE INDEX IF NOT EXISTS idx_att_sched       ON attendance(schedule_id);
CREATE INDEX IF NOT EXISTS idx_att_student     ON attendance(student_id);

CREATE UNIQUE INDEX IF NOT EXISTS idx_instructor_schedule
ON schedules(instructor_id, schedule_date, start_time, end_time)
WHERE status != 'dibatalkan' AND instructor_id IS NOT NULL;