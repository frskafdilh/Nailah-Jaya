import jwt from "jsonwebtoken";

// Satpam 1: cek token
export function authenticate(req, res, next) {
  const header = req.headers.authorization || "";
  const [scheme, token] = header.split(" ");

  if (scheme !== "Bearer" || !token) {
    return res.status(401).json({ success: false, message: "Silakan login terlebih dahulu" });
  }

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    req.user = { id: payload.id, role: payload.role };
    next();
  } catch (err) {
    const message =
      err.name === "TokenExpiredError"
        ? "Sesi berakhir, silakan login ulang"
        : "Token tidak valid";
    return res.status(401).json({ success: false, message });
  }
}

// Satpam 2: cek role. Contoh pemakaian: authorize("admin")
export function authorize(...roles) {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({ success: false, message: "Anda tidak memiliki akses" });
    }
    next();
  };
}

export function optionalAuth(req, res, next) {
  const [scheme, token] = (req.headers.authorization || "").split(" ");
  if (scheme === "Bearer" && token) {
    try {
      const payload = jwt.verify(token, process.env.JWT_SECRET);
      req.user = { id: payload.id, role: payload.role };
    } catch {
      // token rusak diabaikan, diperlakukan sebagai pengunjung
    }
  }
  next();
}