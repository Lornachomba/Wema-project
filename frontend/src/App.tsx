import { Navigate, Route, Routes } from 'react-router-dom';
import Register from './pages/register';
import Login from './pages/login';
import Verification from './pages/verification';
import AdminDashboard from './pages/admin/adminDashboard';
import DoctorDashboard from './pages/doctor/doctorDashboard';
import UserDashboard from './pages/user/userDashboard';
import Home from './pages/home';

function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/register" element={<Register />} />
      <Route path="/login" element={<Login />} />
      <Route path="/verify" element={<Verification />} />
      <Route path="/admin/dashboard" element={<AdminDashboard />} />
      <Route path="/doctor/dashboard" element={<DoctorDashboard />} />
      <Route path="/user/dashboard" element={<UserDashboard />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;