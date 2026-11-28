import { BrowserRouter, Routes, Route } from "react-router-dom";
import Home from "./pages/Home";
import Register from "./pages/Register";
import Login from "./pages/auth/login";
import StudentDashboard from "./pages/student/StudentDashboard";
import StudentDetail from "./pages/student/StudentDetail";
import "./styles/global.css"; // ← TAMBAH INI DI ATAS
import "./styles/public.css";
import "./styles/student.css";
import "./styles/mitra.css";
import StudentSchedule from "./pages/student/StudentSchedule";
import DashboardMitra from "./pages/admin/DashboardMitra";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/register" element={<Register />} />
        <Route path="/dashboard-mitra" element={<DashboardMitra />} />
        <Route path="/login" element={<Login />} />
        <Route path="/student/dashboard" element={<StudentDashboard />} />
        <Route path="/student/detail" element={<StudentDetail />} />
        <Route path="/student/schedule" element={<StudentSchedule />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;