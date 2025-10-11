import { useState, useEffect } from "react";
import QRCode from "react-qr-code";
import { useNavigate } from "react-router-dom";

export default function QueueManagement() {
  const navigate = useNavigate();
  const [queues, setQueues] = useState([]);

  const fetchQueues = async () => {
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL}/api/queues/with-users`);
      const data = await res.json();
      if (data.success) {
        setQueues(data.queues);
      } else {
        alert("Failed to fetch queues.");
      }
    } catch (err) {
      console.error("Error fetching queues:", err);
      alert("Error fetching queues.");
    }
  };

  // Calculate queue status per queue
  const getQueueStatus = (queue) => {
    const now = new Date();
    const [endHour, endMin] = queue.endTime.split(":").map(Number);
    const endTime = new Date();
    endTime.setHours(endHour, endMin, 0, 0);

    const joinedCount = queue.users?.length || 0;

    if (now > endTime || joinedCount >= queue.maxTokens) {
      return { text: "Closed", color: "text-red-600 font-bold" };
    } else if (joinedCount >= queue.maxTokens - 1) {
      return { text: "Almost Full", color: "text-yellow-600 font-bold" };
    }
    return { text: "Open", color: "text-green-600 font-bold" };
  };

  useEffect(() => {
    fetchQueues();
  }, []);

  const handleEdit = (id) => {
    navigate(`/qr-generator?editId=${id}`);
    const editingQueue = queues.find(q => q._id === id);
    if (editingQueue) localStorage.setItem("editingQueue", JSON.stringify(editingQueue));
  };

const handleDelete = async (id) => {
  if (!window.confirm("Are you sure you want to delete this queue?")) return;

  try {
    // ✅ Call backend API
    const response = await fetch(`${import.meta.env.VITE_API_URL}/api/queues/${id}`, {
      method: "DELETE",
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Failed to delete queue");
    }

    // ✅ Remove from local state and storage
    const updatedQueues = queues.filter(q => q._id !== id);
    setQueues(updatedQueues);
    localStorage.setItem("queues", JSON.stringify(updatedQueues));

    alert("Queue deleted successfully!");
  } catch (err) {
    console.error("Delete failed:", err);
    alert(`Error: ${err.message}`);
  }
};


  const handleOpenUserDashboard = (queueId) => {
    navigate(`/join/${queueId}`);
  };

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 p-4">
      {queues.map((q) => {
        const status = getQueueStatus(q); // calculate status per queue

        return (
          <div 
            key={q._id} 
            className="bg-white rounded-xl shadow-lg p-5 flex flex-col items-center transition-transform transform hover:scale-105 hover:shadow-2xl"
          >
            <div 
              onClick={() => handleOpenUserDashboard(q._id)} 
              className="flex flex-col items-center w-full cursor-pointer"
            >
              <h3 className="font-bold text-xl text-gray-800 mb-2">{q.queueName}</h3>
              <p className="text-sm text-gray-500 mb-4 text-center">{q.description}</p>

              {/* Extra info */}
              <div className="bg-gray-50 rounded-lg w-full p-3 mb-4 shadow-inner">
                <p><span className="font-semibold">Users Joined:</span> {q.users?.length || 0}</p>
                <p><span className="font-semibold">Max Capacity:</span> {q.maxTokens || "Unlimited"}</p>
                <p>
                  <span className="font-semibold">Status:</span> 
                  <span className={`ml-1 ${status.color}`}>{status.text}</span>
                </p>
                <p><span className="font-semibold">Start:</span> {q.startTime}</p>
                <p><span className="font-semibold">End:</span> {q.endTime}</p>
                <p><span className="font-semibold">Avg Time:</span> {q.avgTime} min</p>
                <p><span className="font-semibold">Priority:</span> {q.priority}</p>
                <p><span className="font-semibold">Created:</span> {new Date(q.createdAt).toLocaleDateString()}</p>
              </div>
              <QRCode 
                value={`${import.meta.env.VITE_FRONTEND_URL}/join/${q._id}`} 
                size={140} 
                className="mb-2"
              />
              <p className="text-xs text-gray-400 break-all text-center">
                {`${import.meta.env.VITE_FRONTEND_URL}/join/${q._id}`}
              </p>
            </div>

            <div className="flex gap-3 mt-4">
              <button 
                onClick={() => handleEdit(q._id)} 
                className="px-4 py-2 bg-yellow-400 text-white rounded-lg hover:bg-yellow-500 transition"
              >
                Edit
              </button>
              <button 
                onClick={() => handleDelete(q._id)} 
                className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition"
              >
                Delete
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );
}
