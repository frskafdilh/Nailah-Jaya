import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { ArrowLeft } from "lucide-react";

const API_URL = "/api";

function getUserData() {
  try {
    return JSON.parse(localStorage.getItem("user") || "{}");
  } catch {
    return {};
  }
}

function Register() {
  const location = useLocation();
  const navigate = useNavigate();

  const [packages, setPackages] = useState([]);
  const [branches, setBranches] = useState([]);

  const [form, setForm] = useState(() => {
    const user = getUserData();

    return {
      name: user.name || "",
      phone: user.phone || "",
      branchId: "",
      packageId: location.state?.packageId
        ? String(location.state.packageId)
        : "",
    };
  });

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const token = localStorage.getItem("token");

  useEffect(() => {
    if (!token) {
      navigate("/login", {
        replace: true,
        state: location.state,
      });
      return;
    }

    const fetchData = async () => {
      try {
        const [packageResponse, branchResponse] = await Promise.all([
          fetch(`${API_URL}/packages`),
          fetch(`${API_URL}/branches`),
        ]);

        const packageResult = await packageResponse.json();
        const branchResult = await branchResponse.json();

        if (!packageResponse.ok || !packageResult.success) {
          throw new Error(
            packageResult.message || "Gagal mengambil data paket kursus."
          );
        }

        if (!branchResponse.ok || !branchResult.success) {
          throw new Error(
            branchResult.message || "Gagal mengambil data cabang."
          );
        }

        const packageData = packageResult.data.map((item) => ({
          ...item,
          duration:
            item.code === "P"
              ? "1 Jam"
              : `${item.duration_days} Hari`,
          price: Number(item.price),
        }));

        setPackages(packageData);
        setBranches(branchResult.data);

        const selectedPackage = packageData.find(
          (item) =>
            String(item.id) === String(location.state?.packageId) ||
            item.name === location.state?.packageName
        );

        if (selectedPackage) {
          setForm((prev) => ({
            ...prev,
            packageId: String(selectedPackage.id),
          }));
        }
      } catch (err) {
        setError(err.message || "Gagal memuat data pendaftaran.");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [token, navigate, location.state]);

  const selectedPackage = packages.find(
    (item) => String(item.id) === form.packageId
  );

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));

    setError("");
  };

  const formatPrice = (price) =>
    new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      maximumFractionDigits: 0,
    }).format(price);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!token) {
      navigate("/login", {
        state: location.state,
      });
      return;
    }

    if (!form.name.trim() || !form.phone.trim()) {
      setError("Nama dan nomor WhatsApp wajib diisi.");
      return;
    }

    if (!form.branchId || !form.packageId) {
      setError("Silakan pilih cabang dan paket kursus.");
      return;
    }

    try {
      setSubmitting(true);

      const profileResponse = await fetch(`${API_URL}/profile`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          name: form.name.trim(),
          phone: form.phone.trim(),
        }),
      });

      const profileResult = await profileResponse.json();

      if (!profileResponse.ok || !profileResult.success) {
        throw new Error(
          profileResult.message || "Gagal memperbarui profil siswa."
        );
      }

      const updatedUser = {
        ...getUserData(),
        ...profileResult.data,
        name: form.name.trim(),
        phone: form.phone.trim(),
      };

      localStorage.setItem("user", JSON.stringify(updatedUser));

      const registrationResponse = await fetch(
        `${API_URL}/registrations`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            package_id: Number(form.packageId),
            branch_id: Number(form.branchId),
            notes: "",
          }),
        }
      );

      const registrationResult = await registrationResponse.json();

      if (!registrationResponse.ok || !registrationResult.success) {
        throw new Error(
          registrationResult.message || "Gagal menyimpan pendaftaran."
        );
      }

      const selectedBranch = branches.find(
        (item) => String(item.id) === form.branchId
      );

      navigate("/payment", {
        state: {
          registration: {
            ...registrationResult.data,
            name: form.name.trim(),
            phone: form.phone.trim(),
            branch_name: selectedBranch?.name,
          },
          selectedPackage,
        },
      });
    } catch (err) {
      setError(
        err.message || "Tidak dapat menyimpan pendaftaran."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="register">
      <div className="register-container">
        <button
          type="button"
          className="payment-back"
          onClick={() => navigate("/")}
        >
          <ArrowLeft size={18} />
          Kembali
        </button>

        <div className="register-heading">
          <span>NAILAH JAYA</span>
          <h1>Formulir Pendaftaran</h1>
          <p>
            Lengkapi data diri Anda untuk memulai kursus mengemudi.
          </p>
        </div>

        <form className="register-form" onSubmit={handleSubmit}>
          <div className="form-section">
            <h2>Data Calon Siswa</h2>

            <div className="form-group">
              <label htmlFor="name">Nama Lengkap</label>
              <input
                id="name"
                name="name"
                type="text"
                placeholder="Masukkan nama lengkap"
                value={form.name}
                onChange={handleChange}
                minLength={3}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="phone">Nomor WhatsApp</label>
              <input
                id="phone"
                name="phone"
                type="tel"
                placeholder="Masukkan nomor WhatsApp"
                value={form.phone}
                onChange={handleChange}
                pattern="[0-9+\-\s]{8,20}"
                title="Masukkan nomor WhatsApp 8–20 karakter berupa angka, +, - atau spasi"
                required
              />
            </div>
          </div>

          <div className="form-section">
            <div className="form-group">
              <label htmlFor="branchId">Cabang Kursus</label>
              <select
                id="branchId"
                name="branchId"
                value={form.branchId}
                onChange={handleChange}
                required
                disabled={loading || submitting}
              >
                <option value="">Pilih cabang kursus</option>

                {branches.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="packageId">Paket Kursus</label>
              <select
                id="packageId"
                name="packageId"
                value={form.packageId}
                onChange={handleChange}
                required
                disabled={loading || submitting}
              >
                <option value="">Pilih paket kursus</option>

                {packages.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.name} - {item.duration}
                  </option>
                ))}
              </select>
            </div>

            {selectedPackage && (
              <div className="register-price">
                <span>Harga Kursus</span>
                <h3>{formatPrice(selectedPackage.price)}</h3>
              </div>
            )}
          </div>

          {loading && <p>Memuat data pendaftaran...</p>}

          {error && <p className="form-error">{error}</p>}

          <button
            type="submit"
            className="register-submit"
            disabled={loading || submitting}
          >
            {submitting
              ? "Menyimpan Pendaftaran..."
              : "Lanjut ke Pembayaran"}
          </button>
        </form>
      </div>
    </section>
  );
}

export default Register;
