import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import Home from "./pages/public/Home";
import Register from "./pages/public/Register";
import Payment from "./pages/public/Payment";

import Login from "./pages/auth/login";
import RegisterAccount from "./pages/auth/RegisterAccount";

import StudentDashboard from "./pages/student/StudentDashboard";
import StudentDetail from "./pages/student/StudentDetail";
import StudentSchedule from "./pages/student/StudentSchedule";

import DashboardAdmin from "./pages/admin/DashboardAdmin";
import AdminDetail from "./pages/admin/AdminDetail";

import ChatWidget from "./components/chatbot/ChatWidget";

import "./styles/global.css";
import "./styles/public.css";
import "./styles/student.css";
import "./styles/mitra.css";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/register-account" element={<RegisterAccount />} />
        <Route path="/payment" element={<Payment />} />

        <Route path="/dashboard-admin" element={<DashboardAdmin />} />
        <Route
          path="/dashboard-mitra"
          element={<Navigate to="/dashboard-admin" replace />}
        />
        <Route path="/admin/:page" element={<AdminDetail />} />

        <Route path="/student/dashboard" element={<StudentDashboard />} />
        <Route path="/student/detail" element={<StudentDetail />} />
        <Route path="/student/schedule" element={<StudentSchedule />} />
      </Routes>

      <ChatWidget />
    </BrowserRouter>
  );
}

export default App;