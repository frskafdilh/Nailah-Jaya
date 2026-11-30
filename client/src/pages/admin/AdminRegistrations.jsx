
import { useEffect, useMemo, useState } from "react";
import {
  Search,
  Users,
  Clock,
  CheckCircle,
  XCircle,
  X,
  Eye,
  RefreshCw,
} from "lucide-react";
import { apiRequest } from "../../services/api";

const STATUS_LABELS = {
  menunggu: "Menunggu",
  diterima: "Diterima",
  ditolak: "Ditolak",
  batal: "Dibatalkan",
};

function formatDate(value) {
  if (!value) return "-";

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "-";

  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  }).format(date);
}

function AdminRegistrations() {
  const [registrations, setRegistrations] = useState([]);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("semua");
  const [selectedRegistration, setSelectedRegistration] = useState(null);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const loadRegistrations = async () => {
    setLoading(true);
    setError("");

    try {
      const result = await apiRequest("/registrations?limit=100");
      const rows = Array.isArray(result.data) ? result.data : [];

      setRegistrations(rows);

      setSelectedRegistration((current) => {
        if (!current) return null;
        return rows.find((item) => item.id === current.id) || null;
      });
    } catch (err) {
      setError(err.message || "Gagal mengambil data pendaftaran.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRegistrations();
  }, []);

  const updateStatus = async (id, newStatus) => {
    const current = registrations.find((item) => item.id === id);
    if (!current || current.status === newStatus) return;

    setUpdatingId(id);
    setError("");
    setNotice("");

    try {
      const result = await apiRequest(`/registrations/${id}/status`, {
        method: "PUT",
        body: JSON.stringify({ status: newStatus }),
      });

      const updated = result.data;

      setRegistrations((previous) =>
        previous.map((item) => (item.id === id ? updated : item))
      );

      setSelectedRegistration((previous) =>
        previous?.id === id ? updated : previous
      );

      setNotice(result.message || "Status pendaftaran berhasil diperbarui.");
    } catch (err) {
      setError(err.message || "Gagal memperbarui status pendaftaran.");
      await loadRegistrations();
    } finally {
      setUpdatingId(null);
    }
  };

  const filteredRegistrations = useMemo(() => {
    const keyword = search.trim().toLowerCase();

    return registrations.filter((item) => {
      const matchesSearch =
        (item.student_name || "").toLowerCase().includes(keyword) ||
        (item.student_phone || "").toLowerCase().includes(keyword) ||
        (item.student_email || "").toLowerCase().includes(keyword) ||
        (item.package_name || "").toLowerCase().includes(keyword);

      const matchesFilter =
        filter === "semua" || item.status === filter;

      return matchesSearch && matchesFilter;
    });
  }, [registrations, search, filter]);

  const total = registrations.length;
  const waiting = registrations.filter(
    (item) => item.status === "menunggu"
  ).length;
  const accepted = registrations.filter(
    (item) => item.status === "diterima"
  ).length;
  const rejected = registrations.filter(
    (item) => item.status === "ditolak"
  ).length;

  return (
    <div style={{ padding: "30px", fontFamily: "Arial, sans-serif" }}>
      <div style={pageHeaderStyle}>
        <div>
          <h1>Pengelolaan Pendaftaran</h1>
          <p>Kelola data pendaftaran kursus mengemudi NAILAH JAYA.</p>
        </div>

        <button
          type="button"
          onClick={loadRegistrations}
          disabled={loading}
          style={refreshButtonStyle}
        >
          <RefreshCw size={16} />
          {loading ? "Memuat..." : "Refresh"}
        </button>
      </div>

      {error && <div style={errorStyle}>{error}</div>}
      {notice && <div style={successStyle}>{notice}</div>}

      <div style={statsGridStyle}>
        <StatCard title="Total Pendaftar" value={total} icon={<Users />} />
        <StatCard title="Menunggu" value={waiting} icon={<Clock />} />
        <StatCard title="Diterima" value={accepted} icon={<CheckCircle />} />
        <StatCard title="Ditolak" value={rejected} icon={<XCircle />} />
      </div>

      <div style={containerStyle}>
        <h3>Daftar Pendaftar</h3>

        <div style={toolbarStyle}>
          <div style={searchWrapperStyle}>
            <Search size={18} color="#777" />
            <input
              placeholder="Cari nama, WhatsApp, email, atau paket..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={searchInputStyle}
            />
          </div>

          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            style={selectStyle}
          >
            <option value="semua">Semua Status</option>
            <option value="menunggu">Menunggu</option>
            <option value="diterima">Diterima</option>
            <option value="ditolak">Ditolak</option>
            <option value="batal">Dibatalkan</option>
          </select>
        </div>

        <div style={{ overflowX: "auto" }}>
          <table style={tableStyle}>
            <thead>
              <tr>
                {["Nama", "WhatsApp", "Paket", "Tanggal", "Status", "Aksi"].map(
                  (heading) => (
                    <th key={heading} style={headerCellStyle}>
                      {heading}
                    </th>
                  )
                )}
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="6" style={emptyCellStyle}>
                    Memuat data pendaftaran...
                  </td>
                </tr>
              ) : filteredRegistrations.length === 0 ? (
                <tr>
                  <td colSpan="6" style={emptyCellStyle}>
                    Data pendaftar tidak ditemukan.
                  </td>
                </tr>
              ) : (
                filteredRegistrations.map((item) => (
                  <tr key={item.id}>
                    <td style={cellStyle}>
                      <button
                        type="button"
                        onClick={() => setSelectedRegistration(item)}
                        style={nameButtonStyle}
                      >
                        {item.student_name || "-"}
                      </button>
                    </td>

                    <td style={cellStyle}>{item.student_phone || "-"}</td>
                    <td style={cellStyle}>{item.package_name || "-"}</td>
                    <td style={cellStyle}>{formatDate(item.registered_at)}</td>

                    <td style={cellStyle}>
                      <StatusBadge status={item.status} />
                    </td>

                    <td style={cellStyle}>
                      <div style={actionGroupStyle}>
                        <button
                          type="button"
                          title="Lihat detail"
                          onClick={() => setSelectedRegistration(item)}
                          style={detailButtonStyle}
                        >
                          <Eye size={17} />
                        </button>

                        <select
                          aria-label={`Ubah status ${item.student_name}`}
                          value={item.status}
                          disabled={
                            updatingId === item.id ||
                            item.status === "ditolak" ||
                            item.status === "batal"
                          }
                          onChange={(e) =>
                            updateStatus(item.id, e.target.value)
                          }
                          style={selectStyle}
                        >
                          <option value="menunggu">Menunggu</option>
                          <option value="diterima">Diterima</option>
                          <option value="ditolak">Ditolak</option>
                          <option value="batal">Dibatalkan</option>
                        </select>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {selectedRegistration && (
        <div
          style={overlayStyle}
          onClick={() => setSelectedRegistration(null)}
        >
          <div style={modalStyle} onClick={(e) => e.stopPropagation()}>
            <div style={modalHeaderStyle}>
              <div>
                <h2 style={{ margin: 0 }}>Detail Pendaftar</h2>
                <p style={{ color: "#777", marginBottom: 0 }}>
                  Informasi pendaftaran kursus
                </p>
              </div>

              <button
                type="button"
                onClick={() => setSelectedRegistration(null)}
                style={closeButtonStyle}
                aria-label="Tutup detail"
              >
                <X size={22} />
              </button>
            </div>

            <div style={detailListStyle}>
              <DetailItem label="ID Pendaftaran" value={selectedRegistration.id} />
              <DetailItem
                label="Nama Pendaftar"
                value={selectedRegistration.student_name}
              />
              <DetailItem
                label="Email"
                value={selectedRegistration.student_email}
              />
              <DetailItem
                label="Nomor WhatsApp"
                value={selectedRegistration.student_phone}
              />
              <DetailItem
                label="Paket Kursus"
                value={selectedRegistration.package_name}
              />
              <DetailItem
                label="Cabang"
                value={selectedRegistration.branch_name}
              />
              <DetailItem
                label="Tanggal Pendaftaran"
                value={formatDate(selectedRegistration.registered_at)}
              />
              <DetailItem
                label="Catatan"
                value={selectedRegistration.notes || "-"}
              />

              <div style={detailItemStyle}>
                <span style={detailLabelStyle}>Status Pendaftaran</span>
                <StatusBadge status={selectedRegistration.status} />
              </div>
            </div>

            <div style={modalFooterStyle}>
              <button
                type="button"
                onClick={() => setSelectedRegistration(null)}
                style={closeModalButtonStyle}
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function StatCard({ title, value, icon }) {
  return (
    <div style={statCardStyle}>
      <div style={{ color: "#d88c54", marginBottom: "10px" }}>{icon}</div>
      <p style={{ margin: "0 0 8px", color: "#666" }}>{title}</p>
      <h2 style={{ margin: 0 }}>{value}</h2>
    </div>
  );
}

function StatusBadge({ status }) {
  const colors = {
    menunggu: { background: "#fff4df", color: "#b7791f" },
    diterima: { background: "#e5f7ed", color: "#25834e" },
    ditolak: { background: "#fde8e8", color: "#c53030" },
    batal: { background: "#eeeeee", color: "#666666" },
  };

  return (
    <span style={{ ...badgeStyle, ...(colors[status] || {}) }}>
      {STATUS_LABELS[status] || status || "-"}
    </span>
  );
}

function DetailItem({ label, value }) {
  return (
    <div style={detailItemStyle}>
      <span style={detailLabelStyle}>{label}</span>
      <strong style={{ color: "#333" }}>{value ?? "-"}</strong>
    </div>
  );
}

const pageHeaderStyle = {
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
  gap: "15px",
  flexWrap: "wrap",
  marginBottom: "25px",
};

const refreshButtonStyle = {
  display: "flex",
  alignItems: "center",
  gap: "8px",
  padding: "10px 14px",
  border: "1px solid #ddd",
  borderRadius: "8px",
  background: "white",
  cursor: "pointer",
};

const errorStyle = {
  padding: "12px 15px",
  marginBottom: "15px",
  borderRadius: "8px",
  background: "#fde8e8",
  color: "#b42318",
};

const successStyle = {
  padding: "12px 15px",
  marginBottom: "15px",
  borderRadius: "8px",
  background: "#e5f7ed",
  color: "#25834e",
};

const statsGridStyle = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
  gap: "15px",
  marginBottom: "25px",
};

const statCardStyle = {
  background: "white",
  padding: "20px",
  borderRadius: "12px",
  boxShadow: "0 2px 10px rgba(0,0,0,0.06)",
};

const containerStyle = {
  background: "white",
  padding: "20px",
  borderRadius: "12px",
  boxShadow: "0 2px 10px rgba(0,0,0,0.06)",
};

const toolbarStyle = {
  display: "flex",
  gap: "12px",
  marginBottom: "20px",
  flexWrap: "wrap",
};

const searchWrapperStyle = {
  flex: 1,
  minWidth: "200px",
  display: "flex",
  alignItems: "center",
  gap: "10px",
  border: "1px solid #ddd",
  borderRadius: "8px",
  padding: "0 10px",
};

const searchInputStyle = {
  padding: "10px 0",
  width: "100%",
  border: "none",
  outline: "none",
};

const selectStyle = {
  padding: "9px 10px",
  border: "1px solid #ddd",
  borderRadius: "8px",
  background: "white",
};

const tableStyle = {
  width: "100%",
  borderCollapse: "collapse",
  minWidth: "700px",
};

const headerCellStyle = {
  padding: "12px",
  textAlign: "left",
  background: "#f5f6fa",
  color: "#555",
};

const cellStyle = {
  padding: "13px 12px",
  borderBottom: "1px solid #eee",
  textAlign: "left",
};

const emptyCellStyle = {
  ...cellStyle,
  textAlign: "center",
  color: "#888",
};

const nameButtonStyle = {
  padding: 0,
  border: "none",
  background: "none",
  color: "#bd7743",
  fontWeight: 600,
  cursor: "pointer",
  textAlign: "left",
};

const actionGroupStyle = {
  display: "flex",
  gap: "8px",
  alignItems: "center",
};

const detailButtonStyle = {
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  padding: "8px",
  border: "1px solid #ddd",
  borderRadius: "7px",
  background: "white",
  color: "#555",
  cursor: "pointer",
};

const badgeStyle = {
  display: "inline-block",
  padding: "6px 11px",
  borderRadius: "20px",
  fontSize: "12px",
  fontWeight: 600,
};

const overlayStyle = {
  position: "fixed",
  inset: 0,
  background: "rgba(0,0,0,0.45)",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  padding: "20px",
  zIndex: 1000,
};

const modalStyle = {
  width: "100%",
  maxWidth: "480px",
  maxHeight: "90vh",
  overflowY: "auto",
  background: "white",
  borderRadius: "14px",
  padding: "24px",
  boxShadow: "0 10px 35px rgba(0,0,0,0.2)",
};

const modalHeaderStyle = {
  display: "flex",
  justifyContent: "space-between",
  alignItems: "flex-start",
  gap: "15px",
  paddingBottom: "18px",
  borderBottom: "1px solid #eee",
};

const closeButtonStyle = {
  border: "none",
  background: "transparent",
  cursor: "pointer",
  color: "#666",
  padding: "4px",
};

const detailListStyle = {
  display: "flex",
  flexDirection: "column",
  gap: "18px",
  padding: "22px 0",
};

const detailItemStyle = {
  display: "flex",
  flexDirection: "column",
  gap: "7px",
};

const detailLabelStyle = {
  color: "#888",
  fontSize: "13px",
};

const modalFooterStyle = {
  display: "flex",
  justifyContent: "flex-end",
  borderTop: "1px solid #eee",
  paddingTop: "18px",
};

const closeModalButtonStyle = {
  padding: "10px 20px",
  border: "none",
  borderRadius: "8px",
  background: "#bd7743",
  color: "white",
  cursor: "pointer",
};

export default AdminRegistrations;
