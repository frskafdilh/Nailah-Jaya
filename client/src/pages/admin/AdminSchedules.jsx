
import { useState } from "react";
import {
  CalendarDays,
  Clock,
  Users,
  Plus,
  Search,
  Eye,
  X,
} from "lucide-react";

function getTodayDate() {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function AdminSchedules() {
  const [schedules, setSchedules] = useState([
    {
      id: 1,
      student: "Andi Saputra",
      instructor: "Pak Budi",
      date: "2026-11-29",
      time: "08:00",
      package: "Paket A",
      status: "Terjadwal",
    },
    {
      id: 2,
      student: "Budi Santoso",
      instructor: "Pak Ahmad",
      date: "2026-11-29",
      time: "10:00",
      package: "Paket C",
      status: "Selesai",
    },
    {
      id: 3,
      student: "Citra Lestari",
      instructor: "Pak Rudi",
      date: "2026-11-30",
      time: "13:00",
      package: "Paket B",
      status: "Terjadwal",
    },
  ]);

  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("Semua");
  const [showForm, setShowForm] = useState(false);
  const [selectedSchedule, setSelectedSchedule] = useState(null);
  const [error, setError] = useState("");

  const [form, setForm] = useState({
    student: "",
    instructor: "",
    date: "",
    time: "",
    package: "Paket A",
  });

  const updateStatus = (id, status) => {
    setSchedules((previous) =>
      previous.map((item) =>
        item.id === id ? { ...item, status } : item
      )
    );

    setSelectedSchedule((previous) =>
      previous?.id === id
        ? { ...previous, status }
        : previous
    );
  };

  const addSchedule = (e) => {
    e.preventDefault();
    setError("");

    const studentName = form.student.trim();
    const instructorName = form.instructor.trim();

    if (!studentName || !instructorName || !form.date || !form.time) {
      setError("Semua kolom wajib diisi.");
      return;
    }

    if (form.date < getTodayDate()) {
      setError("Tanggal jadwal tidak boleh sebelum hari ini.");
      return;
    }

    const hasConflict = schedules.some((item) => {
      if (item.date !== form.date || item.time !== form.time) {
        return false;
      }

      const sameStudent =
        item.student.trim().toLowerCase() === studentName.toLowerCase();

      const sameInstructor =
        item.instructor.trim().toLowerCase() === instructorName.toLowerCase();

      return sameStudent || sameInstructor;
    });

    if (hasConflict) {
      setError(
        "Jadwal bentrok. Siswa atau instruktur sudah memiliki jadwal pada tanggal dan jam tersebut."
      );
      return;
    }

    const newSchedule = {
      id: Date.now(),
      ...form,
      student: studentName,
      instructor: instructorName,
      status: "Terjadwal",
    };

    setSchedules((previous) => [...previous, newSchedule]);

    setForm({
      student: "",
      instructor: "",
      date: "",
      time: "",
      package: "Paket A",
    });

    setShowForm(false);
    setError("");
  };

  const filteredSchedules = schedules.filter((item) => {
    const keyword = search.toLowerCase();

    const matchesSearch =
      item.student.toLowerCase().includes(keyword) ||
      item.instructor.toLowerCase().includes(keyword);

    const matchesFilter =
      filter === "Semua" || item.status === filter;

    return matchesSearch && matchesFilter;
  });

  const total = schedules.length;
  const planned = schedules.filter(
    (item) => item.status === "Terjadwal"
  ).length;
  const completed = schedules.filter(
    (item) => item.status === "Selesai"
  ).length;

  return (
    <div style={pageStyle}>
      <div style={{ marginBottom: "25px" }}>
        <h1>Pengelolaan Jadwal Kursus</h1>
        <p>Atur jadwal latihan siswa dan instruktur NAILAH JAYA.</p>
      </div>

      {/* STATISTIK */}
      <div style={statsGridStyle}>
        <StatCard
          title="Total Jadwal"
          value={total}
          icon={<CalendarDays />}
        />
        <StatCard
          title="Terjadwal"
          value={planned}
          icon={<Clock />}
        />
        <StatCard
          title="Selesai"
          value={completed}
          icon={<Users />}
        />
      </div>

      <div style={containerStyle}>
        {/* HEADER */}
        <div style={toolbarHeaderStyle}>
          <h3>Daftar Jadwal</h3>

          <button
            type="button"
            onClick={() => {
              setShowForm(!showForm);
              setError("");
            }}
            style={addButtonStyle}
          >
            <Plus size={17} />
            {showForm ? "Tutup Form" : "Tambah Jadwal"}
          </button>
        </div>

        {/* FORM TAMBAH JADWAL */}
        {showForm && (
          <form onSubmit={addSchedule} style={formStyle}>
            <input
              placeholder="Nama siswa"
              value={form.student}
              onChange={(e) =>
                setForm({ ...form, student: e.target.value })
              }
              style={inputStyle}
              required
            />

            <input
              placeholder="Nama instruktur"
              value={form.instructor}
              onChange={(e) =>
                setForm({ ...form, instructor: e.target.value })
              }
              style={inputStyle}
              required
            />

            <input
              type="date"
              min={getTodayDate()}
              value={form.date}
              onChange={(e) =>
                setForm({ ...form, date: e.target.value })
              }
              style={inputStyle}
              required
            />

            <input
              type="time"
              value={form.time}
              onChange={(e) =>
                setForm({ ...form, time: e.target.value })
              }
              style={inputStyle}
              required
            />

            <select
              value={form.package}
              onChange={(e) =>
                setForm({ ...form, package: e.target.value })
              }
              style={inputStyle}
            >
              {[
                "Paket A",
                "Paket B",
                "Paket C",
                "Paket D",
                "Paket E",
                "Paket F",
                "Paket G",
                "Paket H",
              ].map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>

            {error && (
              <div style={errorStyle}>
                {error}
              </div>
            )}

            <div style={{ gridColumn: "1 / -1" }}>
              <button type="submit" style={addButtonStyle}>
                <Plus size={16} />
                Simpan Jadwal
              </button>
            </div>
          </form>
        )}

        {/* PENCARIAN DAN FILTER */}
        <div style={filterToolbarStyle}>
          <div style={searchWrapperStyle}>
            <Search size={18} color="#777" />
            <input
              placeholder="Cari siswa atau instruktur..."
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
            <option value="Semua">Semua Status</option>
            <option value="Terjadwal">Terjadwal</option>
            <option value="Selesai">Selesai</option>
          </select>
        </div>

        {/* TABEL JADWAL */}
        <div style={{ overflowX: "auto" }}>
          <table style={tableStyle}>
            <thead>
              <tr>
                {[
                  "Siswa",
                  "Instruktur",
                  "Tanggal",
                  "Jam",
                  "Paket",
                  "Status",
                  "Aksi",
                ].map((heading) => (
                  <th key={heading} style={headerCellStyle}>
                    {heading}
                  </th>
                ))}
              </tr>
            </thead>

            <tbody>
              {filteredSchedules.map((item) => (
                <tr key={item.id}>
                  <td style={cellStyle}>
                    <button
                      type="button"
                      onClick={() => setSelectedSchedule(item)}
                      style={nameButtonStyle}
                    >
                      {item.student}
                    </button>
                  </td>

                  <td style={cellStyle}>{item.instructor}</td>
                  <td style={cellStyle}>{formatDate(item.date)}</td>
                  <td style={cellStyle}>{item.time}</td>
                  <td style={cellStyle}>{item.package}</td>

                  <td style={cellStyle}>
                    <StatusBadge status={item.status} />
                  </td>

                  <td style={cellStyle}>
                    <div style={{ display: "flex", gap: "8px" }}>
                      <button
                        type="button"
                        title="Lihat detail"
                        onClick={() => setSelectedSchedule(item)}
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
                        <option value="Terjadwal">Terjadwal</option>
                        <option value="Selesai">Selesai</option>
                      </select>
                    </div>
                  </td>
                </tr>
              ))}

              {filteredSchedules.length === 0 && (
                <tr>
                  <td colSpan="7" style={emptyCellStyle}>
                    Jadwal tidak ditemukan.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* MODAL DETAIL JADWAL */}
      {selectedSchedule && (
        <div
          style={overlayStyle}
          onClick={() => setSelectedSchedule(null)}
        >
          <div
            style={modalStyle}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={modalHeaderStyle}>
              <div>
                <h2 style={{ margin: 0 }}>Detail Jadwal</h2>
                <p style={{ color: "#777", marginBottom: 0 }}>
                  Informasi jadwal latihan siswa
                </p>
              </div>

              <button
                type="button"
                onClick={() => setSelectedSchedule(null)}
                style={closeButtonStyle}
                aria-label="Tutup detail"
              >
                <X size={22} />
              </button>
            </div>

            <div style={detailListStyle}>
              <DetailItem
                label="Nama Siswa"
                value={selectedSchedule.student}
              />
              <DetailItem
                label="Nama Instruktur"
                value={selectedSchedule.instructor}
              />
              <DetailItem
                label="Tanggal Latihan"
                value={formatDate(selectedSchedule.date)}
              />
              <DetailItem
                label="Jam Latihan"
                value={selectedSchedule.time}
              />
              <DetailItem
                label="Paket Kursus"
                value={selectedSchedule.package}
              />

              <div style={detailItemStyle}>
                <span style={detailLabelStyle}>Status Jadwal</span>
                <StatusBadge status={selectedSchedule.status} />
              </div>
            </div>

            <div style={modalFooterStyle}>
              <button
                type="button"
                onClick={() => setSelectedSchedule(null)}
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

function formatDate(dateString) {
  if (!dateString) return "-";

  const [year, month, day] = dateString.split("-");

  const monthNames = [
    "Januari",
    "Februari",
    "Maret",
    "April",
    "Mei",
    "Juni",
    "Juli",
    "Agustus",
    "September",
    "Oktober",
    "November",
    "Desember",
  ];

  return `${Number(day)} ${monthNames[Number(month) - 1]} ${year}`;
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
    Terjadwal: {
      background: "#fff4df",
      color: "#b7791f",
    },
    Selesai: {
      background: "#e5f7ed",
      color: "#25834e",
    },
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

// STYLES
const pageStyle = {
  padding: "30px",
  fontFamily: "Arial, sans-serif",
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

const toolbarHeaderStyle = {
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
  gap: "12px",
  flexWrap: "wrap",
  marginBottom: "20px",
};

const addButtonStyle = {
  display: "inline-flex",
  alignItems: "center",
  justifyContent: "center",
  gap: "7px",
  padding: "10px 15px",
  border: "none",
  borderRadius: "8px",
  background: "#bd7743",
  color: "white",
  cursor: "pointer",
  fontWeight: 600,
};

const formStyle = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
  gap: "12px",
  marginBottom: "25px",
  padding: "18px",
  background: "#f7f8fa",
  borderRadius: "10px",
};

const inputStyle = {
  width: "100%",
  boxSizing: "border-box",
  padding: "11px",
  border: "1px solid #ddd",
  borderRadius: "8px",
  background: "white",
};

const errorStyle = {
  gridColumn: "1 / -1",
  padding: "11px 13px",
  background: "#fde8e8",
  color: "#c53030",
  borderRadius: "8px",
  fontSize: "13px",
};

const filterToolbarStyle = {
  display: "flex",
  gap: "12px",
  flexWrap: "wrap",
  marginBottom: "20px",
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
  width: "100%",
  padding: "10px 0",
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
  minWidth: "850px",
  borderCollapse: "collapse",
};

const headerCellStyle = {
  padding: "13px",
  textAlign: "left",
  background: "#f5f6fa",
  color: "#555",
};

const cellStyle = {
  padding: "13px",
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

export default AdminSchedules;
