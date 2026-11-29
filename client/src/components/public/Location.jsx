import { useEffect, useState } from "react";
import { MapPin } from "lucide-react";
import cabang1Image from "../../assets/cabang-1.jpg";
import cabang2Image from "../../assets/cabang-2.jpg";
import cabang3Image from "../../assets/cabang-3.jpg";

const branchImages = {
  "Martubung (Pusat)": cabang1Image,
  "Tanah Enam Ratus": cabang2Image,
  "Marelan Pasar 3": cabang3Image,
};

function Branches() {
  const [locations, setLocations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchBranches = async () => {
      try {
        const response = await fetch("http://localhost:5000/api/branches");
        const result = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(result.message || "Gagal mengambil data cabang.");
        }

        setLocations(result.data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchBranches();
  }, []);

  return (
    <section className="location" id="location">
      <div className="location-container">
        <div className="location-heading">
          <span>
            <MapPin size={16} />
            LOKASI KAMI
          </span>

          <h2>
            Lokasi Cabang <span>Terdekat Anda</span>
          </h2>

          <p>
            Kami hadir melalui tiga lokasi untuk memudahkan Anda mengikuti
            kursus mengemudi.
          </p>
        </div>

        {loading ? (
          <p>Memuat lokasi cabang...</p>
        ) : error ? (
          <p>{error}</p>
        ) : (
          <div className="location-grid">
            {locations.map((item) => (
              <div className="location-card" key={item.id}>
                <div className="location-image">
                  <img
                    src={branchImages[item.name] || cabang1Image}
                    alt={item.name}
                  />
                </div>

                <div className="location-content">
                  <h3>
                    <MapPin size={20} />
                    {item.name}
                  </h3>

                  <p>{item.address}</p>

                  <a
                    href={
                      item.maps_url ||
                      `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(item.address)}`
                    }
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Lihat Maps <span>→</span>
                  </a>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

export default Branches;
