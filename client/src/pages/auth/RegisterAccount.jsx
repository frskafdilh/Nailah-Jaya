import { useState } from "react";
import {
  Link,
  useNavigate,
  useLocation,
} from "react-router-dom";
import {
  UserRound,
  User,
  Mail,
  Phone,
  LockKeyhole,
  Eye,
  EyeOff,
} from "lucide-react";

function RegisterAccount() {
  const navigate = useNavigate();
  const location = useLocation();

  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setError("");

    if (
      !form.name.trim() ||
      !form.email.trim() ||
      !form.phone.trim() ||
      !form.password
    ) {
      setError("Semua kolom harus diisi.");
      return;
    }

    try {
      setLoading(true);

      const registerResponse = await fetch(
        "/api/auth/register",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            name: form.name.trim(),
            email: form.email.trim(),
            phone: form.phone.trim(),
            password: form.password,
          }),
        }
      );

      const registerResult = await registerResponse.json();

      if (
        !registerResponse.ok ||
        !registerResult.success
      ) {
        throw new Error(
          registerResult.message || "Registrasi akun gagal."
        );
      }

      const loginResponse = await fetch(
        "/api/auth/login",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            email: form.email.trim(),
            password: form.password,
          }),
        }
      );

      const loginResult = await loginResponse.json();

      if (!loginResponse.ok || !loginResult.success) {
        throw new Error(
          loginResult.message ||
            "Akun berhasil dibuat, tetapi login otomatis gagal."
        );
      }

      const { token, user } = loginResult.data;

      localStorage.setItem("token", token);
      localStorage.setItem("user", JSON.stringify(user));

      navigate("/register", {
        state: location.state,
      });
    } catch (err) {
      setError(
        err.message || "Tidak dapat terhubung ke server."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="login-page">
      <section className="login-card">
        <div className="login-header">
          <UserRound
            size={36}
            color="#e99560"
            strokeWidth={1.8}
          />

          <h1>Buat Akun Siswa</h1>
          <p>
            Daftarkan akun untuk melanjutkan pendaftaran kursus
          </p>
        </div>

        <form
          onSubmit={handleRegister}
          className="login-form"
        >
          <div className="login-input-group">
            <User className="login-input-icon" size={20} />

            <input
              type="text"
              name="name"
              placeholder="Nama lengkap"
              value={form.name}
              onChange={handleChange}
              required
            />
          </div>

          <div className="login-input-group">
            <Mail className="login-input-icon" size={20} />

            <input
              type="email"
              name="email"
              placeholder="Email"
              value={form.email}
              onChange={handleChange}
              required
            />
          </div>

          <div className="login-input-group">
            <Phone className="login-input-icon" size={20} />

            <input
              type="tel"
              name="phone"
              placeholder="Nomor HP"
              value={form.phone}
              onChange={handleChange}
              required
            />
          </div>

          <div className="login-input-group password-field">
            <LockKeyhole
              className="login-input-icon"
              size={20}
            />

            <input
              className="password-input"
              type={showPassword ? "text" : "password"}
              name="password"
              placeholder="Password"
              value={form.password}
              onChange={handleChange}
              required
            />

            <button
              type="button"
              className="password-toggle"
              onClick={() => setShowPassword(!showPassword)}
              aria-label={
                showPassword
                  ? "Sembunyikan password"
                  : "Lihat password"
              }
            >
              {showPassword ? (
                <EyeOff size={21} />
              ) : (
                <Eye size={21} />
              )}
            </button>
          </div>

          {error && (
            <p className="login-error">{error}</p>
          )}

          <button
            type="submit"
            className="login-button"
            disabled={loading}
          >
            {loading ? "Memproses..." : "Buat Akun"}
          </button>
        </form>

        <p className="login-register">
          Sudah punya akun?{" "}
          <Link
            to="/login"
            state={location.state}
          >
            Login sekarang
          </Link>
        </p>

        <Link to="/" className="login-back">
          Kembali ke Beranda
        </Link>
      </section>
    </main>
  );
}

export default RegisterAccount;
