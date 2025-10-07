import { useState, useEffect } from "react";
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Landing from "../pages/Landing";
import Login from "../pages/Login";
import Register from "../pages/Register";
import QRGenerator from "../components/QRGenerator";
import AdminDashboard from "../pages/AdminDashboard";
import UserDashboard from "../pages/UserDashboard";


export default function AppRouter() {
  const [queues, setQueues] = useState([]);


  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/admin" element={<AdminDashboard queues={queues} setQueues={setQueues} />} />
        <Route path="/qr-generator" element={<QRGenerator queues={queues} setQueues={setQueues} />} />
        <Route path="/join/:queueId" element={<UserDashboard />} />
      </Routes>
    </BrowserRouter>
  );
}
