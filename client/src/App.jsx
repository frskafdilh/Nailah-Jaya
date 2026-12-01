import { BrowserRouter, Routes, Route } from "react-router-dom";
import Home from "./pages/public/Home";
import Register from "./pages/public/Register";
import Payment from "./pages/public/Payment";
import Login from "./pages/auth/login";
import RegisterAccount from "./pages/auth/RegisterAccount";
import StudentDashboard from "./pages/student/StudentDashboard";
import StudentDetail from "./pages/student/StudentDetail";
import StudentSchedule from "./pages/student/StudentSchedule";
import DashboardMitra from "./pages/admin/DashboardMitra";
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
        <Route path="/register-account" element={<RegisterAccount />} />
        <Route path="/register" element={<Register />} />
        <Route path="/payment" element={<Payment />} />
        <Route path="/dashboard-mitra" element={<DashboardMitra />} />
        <Route path="/student/dashboard" element={<StudentDashboard />} />
        <Route path="/student/detail" element={<StudentDetail />} />
        <Route path="/student/schedule" element={<StudentSchedule />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
