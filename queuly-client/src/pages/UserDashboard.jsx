import axios from "axios";
import { useParams } from "react-router-dom";
import { useState, useEffect } from "react";
import UserSidebar from "../components/UserSidebar";
import QueueJoinForm from "../components/QueueJoinForm";
import QueueStatusCard from "../components/QueueStatusCard";
import TokenReLogin from "../components/TokenReLogin";

export default function UserDashboard() {
  const { queueId } = useParams();
  const [queue, setQueue] = useState(null);
  const [user, setUser] = useState(null);

  useEffect(() => {
  const fetchQueue = async () => {
    try {
      const { data } = await axios.get(`${import.meta.env.VITE_API_URL}/api/queues`);
      const current = data.queues.find((q) => q._id === queueId);
      setQueue(current);
    } catch (err) {
      console.error("Error fetching queue:", err);
    }
    };
    fetchQueue();
  }, [queueId]);


  if (!queue) {
    return <div className="min-h-screen flex justify-center items-center">Queue not found</div>;
  }

  const handleLeave = () => {
    const savedUsers = JSON.parse(localStorage.getItem(`queueUsers-${queueId}`) || "[]")
      .filter(u => u.tag !== user.tag);
    localStorage.setItem(`queueUsers-${queueId}`, JSON.stringify(savedUsers));
    setUser(null);
  };


  const handlePriorityChange = (type) => {
    setUser(prev => ({
      ...prev,
      priority: type === "increase" ? "high" : "least",
    }));
  };

  const handleComplete = () => {
    alert("Marked as completed!");
    handleLeave();
  };

  return (
    <div className="flex min-h-screen">
      <UserSidebar />
      <div className="flex-1 p-6 bg-gray-100">
        <h1 className="text-2xl font-bold mb-4">{queue.queueName}</h1>
        <p className="mb-6">{queue.description}</p>

        {!user ? (
          <>
            <TokenReLogin queueId={queueId} onFetch={setUser} />
            <QueueJoinForm queueId={queueId} onJoin={setUser} />
          </>
        ) : (
          <>
            <QueueStatusCard user={user} />
          </>
        )}
      </div>
    </div>
  );
}
