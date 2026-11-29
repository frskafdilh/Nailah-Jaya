import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { ArrowLeft } from "lucide-react";

function Register() {
  const location = useLocation();
  const navigate = useNavigate();

  const [packages, setPackages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [packageError, setPackageError] = useState("");

  const [form, setForm] = useState({
    name: location.state?.registration?.name || "",
    phone: location.state?.registration?.phone || "",
    address: location.state?.registration?.address || "",
    package: location.state?.packageName || "",
  });

  useEffect(() => {
    const fetchPackages = async () => {
      try {
        const response = await fetch("http://localhost:5000/api/packages");
        const result = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(result.message || "Gagal mengambil data paket.");
        }

        setPackages(
          result.data.map((item) => ({
            ...item,
            duration:
              item.code === "P"
                ? "1 Jam"
                : `${item.duration_days} Hari`,
            price: Number(item.price),
          }))
        );
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchPackages();
  }, []);

  const selectedPackage = packages.find(
    (item) => item.name === form.package
  );

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));

    if (name === "package" && value) {
      setPackageError("");
    }
  };

  const formatPrice = (price) =>
    new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      maximumFractionDigits: 0,
    }).format(price);

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!form.package) {
      setPackageError("Silakan pilih paket kursus terlebih dahulu.");
      return;
    }

    if (!selectedPackage) return;

    navigate("/payment", {
      state: {
        registration: form,
        selectedPackage,
      },
    });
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

            <div className="form-group">
              <label htmlFor="address">Alamat</label>
              <textarea
                id="address"
                name="address"
                placeholder="Masukkan alamat lengkap"
                value={form.address}
                onChange={handleChange}
                required
              />
            </div>
          </div>

          <div className="form-section">
            <div className="form-group">
              <label htmlFor="package">Paket Kursus</label>

              <select
                id="package"
                name="package"
                value={form.package}
                onChange={handleChange}
                required
                disabled={loading || !!error}
              >
                <option value="">Pilih paket kursus</option>

                {packages.map((item) => (
                  <option key={item.id} value={item.name}>
                    {item.name} - {item.duration}
                  </option>
                ))}
              </select>

              {packageError && (
                <p className="form-error">{packageError}</p>
              )}
            </div>

            {loading && <p>Memuat paket kursus...</p>}
            {error && <p>{error}</p>}

            {selectedPackage && (
              <div className="register-price">
                <span>Harga Kursus</span>
                <h3>{formatPrice(selectedPackage.price)}</h3>
              </div>
            )}
          </div>

          <button
            type="submit"
            className="register-submit"
            disabled={loading || !!error}
          >
            Lanjut ke Pembayaran
          </button>
        </form>
      </div>
    </section>
  );
}

export default Register;
