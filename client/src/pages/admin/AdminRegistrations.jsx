
import { useState } from "react";
import {
  Search,
  Users,
  Clock,
  CheckCircle,
  XCircle,
  X,
  Eye,
} from "lucide-react";

function AdminRegistrations() {
  const [registrations, setRegistrations] = useState([
    {
      id: 1,
      name: "Andi Saputra",
      phone: "081234567890",
      package: "Paket A",
      date: "28 November 2026",
      status: "Menunggu",
    },
    {
      id: 2,
      name: "Budi Santoso",
      phone: "081234567891",
      package: "Paket C",
      date: "28 November 2026",
      status: "Diterima",
    },
    {
      id: 3,
      name: "Citra Lestari",
      phone: "081234567892",
      package: "Paket B",
      date: "27 November 2026",
      status: "Ditolak",
    },
  ]);

  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("Semua");
  const [selectedRegistration, setSelectedRegistration] = useState(null);

  const updateStatus = (id, newStatus) => {
    setRegistrations((previous) =>
      previous.map((item) =>
        item.id === id ? { ...item, status: newStatus } : item
      )
    );

    setSelectedRegistration((previous) =>
      previous?.id === id
        ? { ...previous, status: newStatus }
        : previous
    );
  };

  const filteredRegistrations = registrations.filter((item) => {
    const matchesSearch =
      item.name.toLowerCase().includes(search.toLowerCase()) ||
      item.phone.includes(search);

    const matchesFilter =
      filter === "Semua" || item.status === filter;

    return matchesSearch && matchesFilter;
  });

  const total = registrations.length;
  const waiting = registrations.filter(
    (item) => item.status === "Menunggu"
  ).length;
  const accepted = registrations.filter(
    (item) => item.status === "Diterima"
  ).length;
  const rejected = registrations.filter(
    (item) => item.status === "Ditolak"
  ).length;

  return (
    <div style={{ padding: "30px", fontFamily: "Arial, sans-serif" }}>
      <div style={{ marginBottom: "25px" }}>
        <h1>Pengelolaan Pendaftaran</h1>
        <p>Kelola data pendaftaran kursus mengemudi NAILAH JAYA.</p>
      </div>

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
              placeholder="Cari nama atau nomor WhatsApp..."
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
            <option>Semua</option>
            <option>Menunggu</option>
            <option>Diterima</option>
            <option>Ditolak</option>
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
              {filteredRegistrations.map((item) => (
                <tr key={item.id}>
                  <td style={cellStyle}>
                    <button
                      type="button"
                      onClick={() => setSelectedRegistration(item)}
                      style={nameButtonStyle}
                    >
                      {item.name}
                    </button>
                  </td>

                  <td style={cellStyle}>{item.phone}</td>
                  <td style={cellStyle}>{item.package}</td>
                  <td style={cellStyle}>{item.date}</td>

                  <td style={cellStyle}>
                    <StatusBadge status={item.status} />
                  </td>

                  <td style={cellStyle}>
                    <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
                      <button
                        type="button"
                        title="Lihat detail"
                        onClick={() => setSelectedRegistration(item)}
                        style={detailButtonStyle}
                      >
                        <Eye size={17} />
                      </button>

                      <select
                        value={item.status}
                        onChange={(e) =>
                          updateStatus(item.id, e.target.value)
                        }
                        style={selectStyle}
                      >
                        <option>Menunggu</option>
                        <option>Diterima</option>
                        <option>Ditolak</option>
                      </select>
                    </div>
                  </td>
                </tr>
              ))}

              {filteredRegistrations.length === 0 && (
                <tr>
                  <td colSpan="6" style={emptyCellStyle}>
                    Data pendaftar tidak ditemukan.
                  </td>
                </tr>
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
          <div
            style={modalStyle}
            onClick={(e) => e.stopPropagation()}
          >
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
              <DetailItem
                label="Nama Pendaftar"
                value={selectedRegistration.name}
              />
              <DetailItem
                label="Nomor WhatsApp"
                value={selectedRegistration.phone}
              />
              <DetailItem
                label="Paket Kursus"
                value={selectedRegistration.package}
              />
              <DetailItem
                label="Tanggal Pendaftaran"
                value={selectedRegistration.date}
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
      <div style={{ color: "#d88c54", marginBottom: "10px" }}>
        {icon}
      </div>
      <p style={{ margin: "0 0 8px", color: "#666" }}>{title}</p>
      <h2 style={{ margin: 0 }}>{value}</h2>
    </div>
  );
}

function StatusBadge({ status }) {
  const colors = {
    Menunggu: { background: "#fff4df", color: "#b7791f" },
    Diterima: { background: "#e5f7ed", color: "#25834e" },
    Ditolak: { background: "#fde8e8", color: "#c53030" },
  };

  return (
    <span
      style={{
        ...badgeStyle,
        ...(colors[status] || {}),
      }}
    >
      {status}
    </span>
  );
}

function DetailItem({ label, value }) {
  return (
    <div style={detailItemStyle}>
      <span style={detailLabelStyle}>{label}</span>
      <strong style={{ color: "#333" }}>{value}</strong>
    </div>
  );
}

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
