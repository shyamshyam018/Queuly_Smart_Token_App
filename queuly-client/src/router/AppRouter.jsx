import { useState } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Landing from "../pages/Landing";
import Login from "../pages/Login";
import Register from "../pages/Register";
import QRGenerator from "../components/QRGenerator";
import AdminDashboard from "../pages/AdminDashboard";
import UserDashboard from "../pages/UserDashboard";


export default function AppRouter() {
  const [queues, setQueues] = useState([]);

  // Protected route for admin
  const PrivateAdminRoute = ({ children }) => {
    const token = localStorage.getItem("adminToken");
    return token ? children : <Navigate to="/login" />;
  };

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* Admin Dashboard - Protected */}
        <Route
          path="/admin"
          element={
            <PrivateAdminRoute>
              <AdminDashboard queues={queues} setQueues={setQueues} />
            </PrivateAdminRoute>
          }
        />

        {/* QR Generator */}
        <Route path="/qr-generator" element={<QRGenerator queues={queues} setQueues={setQueues} />} />

        {/* User Dashboard */}
        <Route path="/join/:queueId" element={<UserDashboard />} />


      </Routes>
    </BrowserRouter>
  );
}


