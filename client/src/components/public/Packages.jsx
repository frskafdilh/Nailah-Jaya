import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { CarFront } from "lucide-react";

function Packages() {
  const navigate = useNavigate();
  const [packages, setPackages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchPackages = async () => {
      try {
        const response = await fetch("http://localhost:5000/api/packages");
        const result = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(result.message || "Gagal mengambil data paket.");
        }

        setPackages(result.data);
      } catch (err) {
        setError(err.message || "Tidak dapat terhubung ke server.");
      } finally {
        setLoading(false);
      }
    };

    fetchPackages();
  }, []);

  const regularPackages = packages.filter(
    (item) => item.code !== "P"
  );

  const privatePackage = packages.find(
    (item) => item.code === "P"
  );

  const formatPrice = (price) => {
    return `Rp${Number(price).toLocaleString("id-ID")}`;
  };

  const handleSelectPackage = (item) => {
    navigate("/register", {
      state: {
        packageName: item.name,
        packageId: item.id,
      },
    });
  };

  return (
    <section className="packages" id="packages">
      <div className="packages-container">
        <div className="packages-heading">
          <div className="packages-label">
            <CarFront size={16} />
            PILIHAN KURSUS
          </div>
          <h2>
            <span>Paket Kursus</span> Mengemudi
          </h2>
          <p>
            Temukan paket kursus yang sesuai dengan kebutuhan
            dan waktu belajar Anda.
          </p>
        </div>

        {loading ? (
          <p>Memuat paket kursus...</p>
        ) : error ? (
          <p>{error}</p>
        ) : (
          <>
            <div className="packages-grid">
              {regularPackages.map((item) => (
                <div className="package-card" key={item.id}>
                  <h3>{item.name}</h3>
                  <p className="package-duration">
                    {item.duration_days} Hari · 1 Jam/Hari
                  </p>
                  <h4>{formatPrice(item.price)}</h4>
                  <button
                    className="package-button"
                    onClick={() => handleSelectPackage(item)}
                  >
                    Pilih Paket
                  </button>
                </div>
              ))}
            </div>

            {privatePackage && (
              <div className="private-package">
                <div>
                  <span className="private-label">
                    LAYANAN TAMBAHAN
                  </span>
                  <h3>Kursus Privat</h3>
                  <p>
                    Belajar mengemudi secara privat sesuai kebutuhan Anda.
                  </p>
                </div>

                <div className="private-price">
                  <span>1 Jam</span>
                  <h4>{formatPrice(privatePackage.price)}</h4>
                  <button
                    className="package-button"
                    onClick={() => handleSelectPackage(privatePackage)}
                  >
                    Pilih Privat
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </section>
  );
}

export default Packages;
