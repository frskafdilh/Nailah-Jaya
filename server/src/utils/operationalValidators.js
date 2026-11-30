export const REGISTRATION_STATUSES = ["menunggu", "diterima", "ditolak", "batal"];

function isPositiveInt(value) {
    return /^\d+$/.test(String(value)) && Number(value) > 0;
}

export function validateSchedule({ title, registration_id, instructor_id, branch_id, schedule_date, start_time, end_time, status } = {}, isUpdate = false) {
  const errors = [];

  if (!isUpdate || registration_id !== undefined) {
    if (!registration_id || !Number.isInteger(Number(registration_id)) || Number(registration_id) <= 0)
      errors.push("registration_id harus angka positif");
  }
  if (!isUpdate || instructor_id !== undefined) {
    if (!instructor_id || !Number.isInteger(Number(instructor_id)) || Number(instructor_id) <= 0)
      errors.push("instructor_id harus angka positif");
  }
  if (!isUpdate || branch_id !== undefined) {
    if (!branch_id || !Number.isInteger(Number(branch_id)) || Number(branch_id) <= 0)
      errors.push("branch_id harus angka positif");
  }
  if (!isUpdate || schedule_date !== undefined) {
    if (!schedule_date || !/^\d{4}-\d{2}-\d{2}$/.test(schedule_date))
      errors.push("schedule_date harus format YYYY-MM-DD");
  }
  if (!isUpdate || start_time !== undefined) {
    if (!start_time || !/^\d{2}:\d{2}(:\d{2})?$/.test(start_time))
      errors.push("start_time harus format HH:MM atau HH:MM:SS");
  }
  if (!isUpdate || end_time !== undefined) {
    if (!end_time || !/^\d{2}:\d{2}(:\d{2})?$/.test(end_time))
      errors.push("end_time harus format HH:MM atau HH:MM:SS");
  }

  if (start_time && end_time && start_time >= end_time) {
    errors.push("end_time harus lebih besar dari start_time");
  }

  if (status !== undefined && !["terjadwal", "selesai", "dibatalkan"].includes(status)) {
    errors.push("status jadwal tidak valid");
  }

  if (title !== undefined && title !== null) {
    if (String(title).trim().length < 3)
      errors.push("title minimal 3 karakter");
  }
  return errors;
}

export function validateRegistration({ package_id, branch_id, notes } = {}) {
    const errors = [];

    if (!isPositiveInt(package_id)) errors.push("Paket wajib dipilih");
    if (!isPositiveInt(branch_id)) errors.push("Cabang wajib dipilih");
    if (notes !== undefined && notes !== null) {
    if (typeof notes !== "string" || notes.length > 500) {
        errors.push("Catatan maksimal 500 karakter");
    }
    }
    return errors;
}

export function validateStatusUpdate({ status, notes } = {}) {
    const errors = [];

    if (!REGISTRATION_STATUSES.includes(status)) {
    errors.push(`Status harus salah satu dari: ${REGISTRATION_STATUSES.join(", ")}`);
    }
    if (notes !== undefined && notes !== null) {
    if (typeof notes !== "string" || notes.length > 500) {
        errors.push("Catatan maksimal 500 karakter");
    }
    }
    return errors;
}

export function validateFilters(query, idFields = [], dateFields = []) {
  const errors = [];
  for (const f of idFields) {
    if (query[f] !== undefined && !isPositiveInt(query[f])) {
      errors.push(`${f} harus angka positif`);
    }
  }
  for (const f of dateFields) {
    if (query[f] !== undefined && !/^\d{4}-\d{2}-\d{2}$/.test(query[f])) {
      errors.push(`${f} harus format YYYY-MM-DD`);
    }
  }
  return errors;
}