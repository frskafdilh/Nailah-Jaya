import { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import {
  Eye,
  EyeOff,
  UserRound,
  Mail,
  LockKeyhole,
} from "lucide-react";

function Login() {
  const navigate = useNavigate();
  const location = useLocation();

  const [role, setRole] = useState("siswa");
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");

    if (!email.trim() || !password.trim()) {
      setError("Email dan password harus diisi.");
      return;
    }

    try {
      setLoading(true);

      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          email: email.trim(),
          password,
        }),
      });

      const responseText = await response.text();
      let result;

      try {
        result = responseText ? JSON.parse(responseText) : null;
      } catch {
        throw new Error("Respons server tidak valid. Silakan coba lagi.");
      }

      if (!response.ok || !result?.success) {
        throw new Error(
          result?.message || `Login gagal. Status server: ${response.status}`
        );
      }

      const { token, user } = result.data || {};

      if (!token || !user) {
        throw new Error("Data login dari server tidak lengkap.");
      }

      if (user.role !== role) {
        setError(
          role === "siswa"
            ? "Akun ini bukan akun Siswa."
            : "Akun ini bukan akun Admin."
        );
        return;
      }

      if (user.role === "admin") {
        localStorage.setItem("token", token);
        localStorage.setItem("user", JSON.stringify(user));
        navigate("/dashboard-admin");
        return;
      }

      const registrationResponse = await fetch("/api/registrations/me", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const registrationResult = await registrationResponse.json();

      if (
        !registrationResponse.ok ||
        !registrationResult.success
      ) {
        throw new Error(
          registrationResult.message ||
            "Gagal memeriksa data pendaftaran."
        );
      }

      if (!Array.isArray(registrationResult.data)) {
        throw new Error("Format data pendaftaran tidak sesuai.");
      }

      localStorage.setItem("token", token);
      localStorage.setItem("user", JSON.stringify(user));

      if (registrationResult.data.length === 0) {
        navigate("/register", {
          state: location.state,
        });
      } else {
        navigate("/student/dashboard");
      }
    } catch (err) {
      setError(err.message || "Tidak dapat terhubung ke server.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="login-page">
      <section className="login-card">
        <div className="login-header">
          <UserRound size={36} color="#e99560" strokeWidth={1.8} />
          <h1>Masuk ke Akun Anda</h1>
          <p>Akses dashboard dengan akun Anda</p>
        </div>

        <div className="login-tabs">
          <button
            type="button"
            className={role === "siswa" ? "active" : ""}
            onClick={() => {
              setRole("siswa");
              setError("");
            }}
          >
            Siswa
          </button>

          <button
            type="button"
            className={role === "admin" ? "active" : ""}
            onClick={() => {
              setRole("admin");
              setError("");
            }}
          >
            Admin
          </button>
        </div>

        <form onSubmit={handleLogin} className="login-form">
          <div className="login-input-group">
            <Mail className="login-input-icon" size={20} />

            <input
              id="email"
              type="email"
              placeholder="Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="login-input-group password-field">
            <LockKeyhole className="login-input-icon" size={20} />

            <input
              id="password"
              className="password-input"
              type={showPassword ? "text" : "password"}
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />

            <button
              type="button"
              className="password-toggle"
              onClick={() => setShowPassword(!showPassword)}
              aria-label={
                showPassword ? "Sembunyikan password" : "Lihat password"
              }
            >
              {showPassword ? <EyeOff size={21} /> : <Eye size={21} />}
            </button>
          </div>

          {error && <p className="login-error">{error}</p>}

          <button
            type="submit"
            className="login-button"
            disabled={loading}
          >
            {loading ? "Memproses..." : "Login"}
          </button>
        </form>

        {role === "siswa" && (
          <p className="login-register">
            Belum punya akun?{" "}
            <Link to="/register-account" state={location.state}>
              Daftar sekarang
            </Link>
          </p>
        )}

        <Link to="/" className="login-back">
          Kembali ke Beranda
        </Link>
      </section>
    </main>
  );
}

export default Login;
