const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateRegister({ name, email, password, phone } = {}) {
  const errors = [];

  if (!name || name.trim().length < 3) {
    errors.push("Nama minimal 3 karakter");
  }
  if (!email || !EMAIL_REGEX.test(email)) {
    errors.push("Format email tidak valid");
  }
  if (!password || password.length < 8) {
    errors.push("Password minimal 8 karakter");
  }
  if (phone && !/^[0-9+\-\s]{8,20}$/.test(phone)) {
    errors.push("Format nomor telepon tidak valid");
  }

  return errors;
}

export function validateLogin({ email, password } = {}) {
  const errors = [];
  if (!email || !EMAIL_REGEX.test(email)) errors.push("Format email tidak valid");
  if (!password) errors.push("Password wajib diisi");
  return errors;
}

export function validatePackage({ code, name, duration_days, price } = {}, isUpdate = false) {
  const errors = [];

  if (!isUpdate || code !== undefined) {
    if (!code || !/^[A-Za-z0-9]{1,5}$/.test(code)) errors.push("Kode paket wajib 1-5 huruf/angka");
  }
  if (!isUpdate || name !== undefined) {
    if (!name || name.trim().length < 3) errors.push("Nama paket minimal 3 karakter");
  }
  if (!isUpdate || duration_days !== undefined) {
    if (!Number.isInteger(Number(duration_days)) || Number(duration_days) <= 0)
      errors.push("Durasi harus bilangan bulat lebih dari 0");
  }
  if (!isUpdate || price !== undefined) {
    if (price === undefined || price === "" || isNaN(Number(price)) || Number(price) < 0)
      errors.push("Harga harus angka 0 atau lebih");
  }
  return errors;
}

export function validateBranch({ name, address, phone } = {}, isUpdate = false) {
  const errors = [];

  if (!isUpdate || name !== undefined) {
    if (!name || name.trim().length < 3) errors.push("Nama cabang minimal 3 karakter");
  }
  if (!isUpdate || address !== undefined) {
    if (!address || address.trim().length < 5) errors.push("Alamat minimal 5 karakter");
  }
  if (phone && !/^[0-9+\-\s]{8,20}$/.test(phone)) {
    errors.push("Format nomor telepon tidak valid");
  }
  return errors;
}

export function validateProfileUpdate({ name, phone, password, current_password } = {}) {
  const errors = [];

  if (name !== undefined && (!name || name.trim().length < 3)) {
    errors.push("Nama minimal 3 karakter");
  }
  if (phone !== undefined && phone !== null && phone !== "" && !/^[0-9+\-\s]{8,20}$/.test(phone)) {
    errors.push("Format nomor telepon tidak valid");
  }
  if (password !== undefined) {
    if (password.length < 8) errors.push("Password baru minimal 8 karakter");
    if (!current_password) errors.push("Password lama wajib diisi untuk mengganti password");
  }
  return errors;
}