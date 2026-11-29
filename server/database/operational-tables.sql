ALTER TABLE schedules ADD COLUMN IF NOT EXISTS title VARCHAR(100);
ALTER TABLE schedules ADD COLUMN IF NOT EXISTS notes TEXT;

ALTER TABLE payments ADD COLUMN IF NOT EXISTS verification_status VARCHAR(20) NOT NULL DEFAULT 'pending'
    CHECK (verification_status IN ('pending', 'terverifikasi', 'ditolak'));
ALTER TABLE payments ADD COLUMN IF NOT EXISTS verified_at TIMESTAMPTZ;
ALTER TABLE payments ADD COLUMN IF NOT EXISTS verified_by INTEGER REFERENCES users(id) ON DELETE SET NULL;


ALTER TABLE attendance ADD COLUMN IF NOT EXISTS notes TEXT;

DO $$
BEGIN
        IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'chk_schedule_time') THEN
        ALTER TABLE schedules ADD CONSTRAINT chk_schedule_time CHECK (end_time > start_time);
    END IF;
END $$;

CREATE INDEX IF NOT EXISTS idx_reg_status      ON registrations(status);
CREATE INDEX IF NOT EXISTS idx_reg_student     ON registrations(student_id);
CREATE INDEX IF NOT EXISTS idx_sched_instr_day ON schedules(instructor_id, schedule_date);
CREATE INDEX IF NOT EXISTS idx_sched_reg       ON schedules(registration_id);
CREATE INDEX IF NOT EXISTS idx_pay_reg         ON payments(registration_id);