
import { useState } from "react";
import {
  CalendarDays,
  Clock,
  Users,
  Plus,
  Search,
} from "lucide-react";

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
  };

  const addSchedule = (e) => {
    e.preventDefault();

    if (!form.student || !form.instructor || !form.date || !form.time) {
      return;
    }

    setSchedules((previous) => [
      ...previous,
      {
        id: Date.now(),
        ...form,
        status: "Terjadwal",
      },
    ]);

    setForm({
      student: "",
      instructor: "",
      date: "",
      time: "",
      package: "Paket A",
    });

    setShowForm(false);
  };

  const filteredSchedules = schedules.filter((item) => {
    const matchesSearch =
      item.student.toLowerCase().includes(search.toLowerCase()) ||
      item.instructor.toLowerCase().includes(search.toLowerCase());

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

  const cellStyle = {
    padding: "13px",
    borderBottom: "1px solid #eee",
    textAlign: "left",
  };

  return (
    <div style={{ padding: "30px", fontFamily: "Arial, sans-serif" }}>
      <div style={{ marginBottom: "25px" }}>
        <h1>Pengelolaan Jadwal Kursus</h1>
        <p>Atur jadwal latihan siswa dan instruktur NAILAH JAYA.</p>
      </div>

      <div style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
        gap: "15px",
        marginBottom: "25px",
      }}>
        <StatCard title="Total Jadwal" value={total} icon={<CalendarDays />} />
        <StatCard title="Terjadwal" value={planned} icon={<Clock />} />
        <StatCard title="Selesai" value={completed} icon={<Users />} />
      </div>

      <div style={{
        background: "white",
        padding: "20px",
        borderRadius: "12px",
        boxShadow: "0 2px 10px rgba(0,0,0,0.06)",
      }}>
        <div style={{
          display: "flex",
          justifyContent: "space-between",
          gap: "12px",
          flexWrap: "wrap",
          marginBottom: "20px",
        }}>
          <h3>Daftar Jadwal</h3>

          <button onClick={() => setShowForm(!showForm)}>
            <Plus size={16} /> Tambah Jadwal
          </button>
        </div>

        {showForm && (
          <form onSubmit={addSchedule} style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
            gap: "12px",
            marginBottom: "25px",
            padding: "15px",
            background: "#f7f8fa",
            borderRadius: "10px",
          }}>
            <input
              placeholder="Nama siswa"
              value={form.student}
              onChange={(e) => setForm({...form, student: e.target.value})}
              required
            />

            <input
              placeholder="Nama instruktur"
              value={form.instructor}
              onChange={(e) => setForm({...form, instructor: e.target.value})}
              required
            />

            <input
              type="date"
              value={form.date}
              onChange={(e) => setForm({...form, date: e.target.value})}
              required
            />

            <input
              type="time"
              value={form.time}
              onChange={(e) => setForm({...form, time: e.target.value})}
              required
            />

            <select
              value={form.package}
              onChange={(e) => setForm({...form, package: e.target.value})}
            >
              {["Paket A", "Paket B", "Paket C", "Paket D",
                "Paket E", "Paket F", "Paket G", "Paket H"].map((item) => (
                <option key={item}>{item}</option>
              ))}
            </select>

            <button type="submit">Simpan Jadwal</button>
          </form>
        )}

        <div style={{
          display: "flex",
          gap: "12px",
          flexWrap: "wrap",
          marginBottom: "20px",
        }}>
          <div style={{ flex: 1, minWidth: "200px" }}>
            <Search size={18} />
            <input
              placeholder="Cari siswa atau instruktur..."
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
            <option>Terjadwal</option>
            <option>Selesai</option>
          </select>
        </div>

        <div style={{ overflowX: "auto" }}>
          <table style={{
            width: "100%",
            minWidth: "750px",
            borderCollapse: "collapse",
          }}>
            <thead>
              <tr>
                {["Siswa", "Instruktur", "Tanggal", "Jam", "Paket", "Status"].map(
                  (heading) => (
                    <th key={heading} style={{
                      padding: "13px",
                      textAlign: "left",
                      background: "#f5f6fa",
                    }}>
                      {heading}
                    </th>
                  )
                )}
              </tr>
            </thead>

            <tbody>
              {filteredSchedules.map((item) => (
                <tr key={item.id}>
                  <td style={cellStyle}>{item.student}</td>
                  <td style={cellStyle}>{item.instructor}</td>
                  <td style={cellStyle}>{item.date}</td>
                  <td style={cellStyle}>{item.time}</td>
                  <td style={cellStyle}>{item.package}</td>
                  <td style={cellStyle}>
                    <select
                      value={item.status}
                      onChange={(e) => updateStatus(item.id, e.target.value)}
                    >
                      <option>Terjadwal</option>
                      <option>Selesai</option>
                    </select>
                  </td>
                </tr>
              ))}

              {filteredSchedules.length === 0 && (
                <tr>
                  <td colSpan="6" style={cellStyle}>
                    Jadwal tidak ditemukan.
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

function StatCard({ title, value, icon }) {
  return (
    <div style={{
      background: "white",
      padding: "20px",
      borderRadius: "12px",
      boxShadow: "0 2px 10px rgba(0,0,0,0.06)",
    }}>
      <div style={{ color: "#d88c54", marginBottom: "10px" }}>
        {icon}
      </div>
      <p>{title}</p>
      <h2>{value}</h2>
    </div>
  );
}

export default AdminSchedules;