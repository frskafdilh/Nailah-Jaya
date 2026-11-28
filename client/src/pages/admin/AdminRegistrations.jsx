
import { useState } from "react";
import { Search, Users, Clock, CheckCircle, XCircle } from "lucide-react";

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

  const updateStatus = (id, newStatus) => {
    setRegistrations((previous) =>
      previous.map((item) =>
        item.id === id ? { ...item, status: newStatus } : item
      )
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

      <div style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
        gap: "15px",
        marginBottom: "25px"
      }}>
        <StatCard title="Total Pendaftar" value={total} icon={<Users />} />
        <StatCard title="Menunggu" value={waiting} icon={<Clock />} />
        <StatCard title="Diterima" value={accepted} icon={<CheckCircle />} />
        <StatCard title="Ditolak" value={rejected} icon={<XCircle />} />
      </div>

      <div style={{
        background: "white",
        padding: "20px",
        borderRadius: "12px",
        boxShadow: "0 2px 10px rgba(0,0,0,0.06)"
      }}>
        <h3>Daftar Pendaftar</h3>

        <div style={{
          display: "flex",
          gap: "12px",
          marginBottom: "20px",
          flexWrap: "wrap"
        }}>
          <div style={{ flex: 1, minWidth: "200px" }}>
            <Search size={18} />
            <input
              placeholder="Cari nama atau nomor WhatsApp..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={{ padding: "10px", width: "100%" }}
            />
          </div>

          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            style={{ padding: "10px" }}
          >
            <option>Semua</option>
            <option>Menunggu</option>
            <option>Diterima</option>
            <option>Ditolak</option>
          </select>
        </div>

        <div style={{ overflowX: "auto" }}>
          <table style={{
            width: "100%",
            borderCollapse: "collapse",
            minWidth: "700px"
          }}>
            <thead>
              <tr>
                {["Nama", "WhatsApp", "Paket", "Tanggal", "Status", "Aksi"].map(
                  (heading) => (
                    <th key={heading} style={{
                      padding: "12px",
                      textAlign: "left",
                      background: "#f5f6fa"
                    }}>
                      {heading}
                    </th>
                  )
                )}
              </tr>
            </thead>

            <tbody>
              {filteredRegistrations.map((item) => (
                <tr key={item.id}>
                  <td style={cellStyle}>{item.name}</td>
                  <td style={cellStyle}>{item.phone}</td>
                  <td style={cellStyle}>{item.package}</td>
                  <td style={cellStyle}>{item.date}</td>
                  <td style={cellStyle}>{item.status}</td>
                  <td style={cellStyle}>
                    <select
                      value={item.status}
                      onChange={(e) =>
                        updateStatus(item.id, e.target.value)
                      }
                    >
                      <option>Menunggu</option>
                      <option>Diterima</option>
                      <option>Ditolak</option>
                    </select>
                  </td>
                </tr>
              ))}

              {filteredRegistrations.length === 0 && (
                <tr>
                  <td colSpan="6" style={cellStyle}>
                    Data pendaftar tidak ditemukan.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

const cellStyle = {
  padding: "13px 12px",
  borderBottom: "1px solid #eee",
  textAlign: "left",
};

function StatCard({ title, value, icon }) {
  return (
    <div style={{
      background: "white",
      padding: "20px",
      borderRadius: "12px",
      boxShadow: "0 2px 10px rgba(0,0,0,0.06)"
    }}>
      <div style={{ color: "#d88c54", marginBottom: "10px" }}>
        {icon}
      </div>
      <p>{title}</p>
      <h2>{value}</h2>
    </div>
  );
}

export default AdminRegistrations;