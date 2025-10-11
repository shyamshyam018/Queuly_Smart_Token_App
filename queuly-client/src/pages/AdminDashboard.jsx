import axios from "axios";
import { useState, useEffect } from "react";
import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";
import DashboardStats from "../components/DashboardStats";
import QRGenerator from "../components/QRGenerator";
import QueueManagement from "../components/QueueManagement";
import Settings from "../components/Settings";


export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState("dashboard");
  const [queues, setQueues] = useState([]);

  useEffect(() => {
  const fetchQueues = async () => {
    try {
      const { data } = await axios.get(`${import.meta.env.VITE_API_URL}/api/queues`, {
        headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
      });
      if (data.success) setQueues(data.queues);
    } catch (error) {
      console.error("Failed to fetch queues:", error);
    }
  };

    fetchQueues();
  }, []);

  const renderContent = () => {
    switch(activeTab) {
      case "dashboard":
        return <DashboardStats queues={queues} />;
      case "qr-generator":
        return <QRGenerator setQueues={setQueues} />;
      case "queue-management":
        return <QueueManagement queues={queues} setQueues={setQueues} />;
      case "settings":
        return <Settings />;
      default:
        return <DashboardStats queues={queues} />;
    }
  };

  return (
    <div className="flex h-screen bg-gray-100">
      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />
      <div className="flex-1 flex flex-col">
        <Navbar />
        <main className="p-6 overflow-auto">{renderContent()}</main>
      </div>
    </div>
  );
}
