import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Eye,
  EyeOff,
  UserRound,
  Mail,
  LockKeyhole,
} from "lucide-react";

function Login() {
  const [role, setRole] = useState("siswa");
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const navigate = useNavigate();

  const handleLogin = (e) => {
    e.preventDefault();
    setError("");

    if (!email.trim() || !password.trim()) {
      setError("Email atau nomor HP dan password harus diisi.");
      return;
    }

    if (role === "siswa") {
      navigate("/student/dashboard");
    } else {
      navigate("/mitra/dashboard");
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
            className={role === "mitra" ? "active" : ""}
            onClick={() => {
              setRole("mitra");
              setError("");
            }}
          >
            Mitra
          </button>
        </div>

        <form onSubmit={handleLogin} className="login-form">
          <div className="login-input-group">
            <Mail className="login-input-icon" size={20} />
            <input
              id="email"
              type="text"
              placeholder="Email atau Nomor HP"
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
              {showPassword ? (
                <EyeOff size={21} />
              ) : (
                <Eye size={21} />
              )}
            </button>
          </div>

          {error && <p className="login-error">{error}</p>}

          <button type="submit" className="login-button">
            Login 
          </button>
        </form>

        {role === "siswa" && (
          <p className="login-register">
            Belum punya akun?{" "}
            <Link to="/register">Daftar sekarang</Link>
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