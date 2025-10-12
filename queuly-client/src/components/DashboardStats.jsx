import axios from "axios";
import { useEffect, useState } from "react";
import { CheckCircle, XCircle, Bell, ArrowUp, ArrowDown, ChevronDown } from "lucide-react";

export default function DashboardStats() {
  const [queues, setQueues] = useState([]);
  const [queueUsers, setQueueUsers] = useState({});
  const [draggingUser, setDraggingUser] = useState(null);
  const [hoveredUser, setHoveredUser] = useState(null);

  // 🚀 Fetch queues with users
  const fetchQueues = async () => {
  try {
    const { data } = await axios.get(`${import.meta.env.VITE_API_URL}/api/queues/with-users`);
    setQueues(data.queues || []);

    const usersObj = {};
    data.queues.forEach((q) => {
      // Prefer optimizedUsers if present
      if (q.optimizedUsers && q.optimizedUsers.length) {
        usersObj[q._id] = q.optimizedUsers.sort((a, b) => a.order - b.order);
      } else {
        usersObj[q._id] = (q.users || []).sort((a, b) => a.order - b.order);
      }
    });

    setQueueUsers(usersObj);
  } catch (err) {
    console.error("Error fetching queues:", err);
  }
};


  useEffect(() => {
    fetchQueues();
  }, []);

  

const fetchUserStats = async () => {
  const allStats = {};

  for (const queue of queues) {
    const users = queueUsers[queue._id] || [];
    allStats[queue._id] = {};

    for (const user of users) {
      const stats = await fetchUserStats(queue._id, user._id || user.tag); // depends on your backend key
      allStats[queue._id][user.tag] = stats;
    }
  }

  return allStats;
};



  // 🧩 Helper to update + persist reorder
  const updateQueueUsers = async (queueId, updatedUsers) => {
    setQueueUsers((prev) => ({ ...prev, [queueId]: updatedUsers }));

    try {
      await axios.patch(`${import.meta.env.VITE_API_URL}/api/queues/${queueId}/users/reorder`, {
        orderedUsers: updatedUsers.map((u, index) => ({ tag: u.tag, order: index + 1 })),
      });
    } catch (err) {
      console.error("Error saving user order:", err);
    }
  };

  // ✅ Move user back
  const handleMoveBack = async (queueId, tag) => {
    try {
      await axios.patch(`${import.meta.env.VITE_API_URL}/api/queues/${queueId}/users/${tag}/move-back`);
      const updated = [...(queueUsers[queueId] || [])];
      const index = updated.findIndex((u) => u.tag === tag);
      if (index < updated.length - 1) [updated[index], updated[index + 1]] = [updated[index + 1], updated[index]];
      updateQueueUsers(queueId, updated);
    } catch (err) {
      console.error("Error moving back:", err);
    }
  };

  // ✅ Move user front
  const handleMoveFront = async (queueId, tag) => {
    try {
      await axios.patch(`${import.meta.env.VITE_API_URL}/api/queues/${queueId}/users/${tag}/move-front`);
      const updated = [...(queueUsers[queueId] || [])];
      const index = updated.findIndex((u) => u.tag === tag);
      if (index > 0) [updated[index], updated[index - 1]] = [updated[index - 1], updated[index]];
      updateQueueUsers(queueId, updated);
    } catch (err) {
      console.error("Error moving front:", err);
    }
  };

  // 🔔 Notify user
  const handleNotify = async (tag) => {
    const message = prompt("Enter custom message (or leave blank for default):");
    const advanceMinutes = parseInt(prompt("Notify how many minutes before? (leave blank for none)")) || undefined;

    try {
      await axios.post(`${import.meta.env.VITE_API_URL}/api/queues/user/${tag}/notify`, {
        message,
        advanceMinutes,
      });
      alert(`User ${tag} has been notified!`);
    } catch (err) {
      console.error("Notify error:", err);
      alert("Failed to notify user");
    }
  };

  const handleNotifyTop = async (queueId) => {
  try {
    const res = await axios.post(`${import.meta.env.VITE_API_URL}/api/queues/${queueId}/notify-top`);
    alert(`User ${res.data.message} has been notified!`);
    
  } catch (err) {
    console.error(err);
    alert("Failed to notify top user");
  }
};


  // ✅ Mark Complete
  const handleComplete = async (tag) => {
    try {
      await axios.patch(`${import.meta.env.VITE_API_URL}/api/queues/user/${tag}`, { completed: true });
      const updatedUsers = {};
      Object.keys(queueUsers).forEach((queueId) => {
        updatedUsers[queueId] = queueUsers[queueId].map((u) =>
          u.tag === tag ? { ...u, completed: true } : u
        );
      });
      setQueueUsers(updatedUsers);
    } catch (err) {
      console.error("Error marking complete:", err);
    }
  };

  // 🗑 Remove user
  const handleRemove = async (tag) => {
    try {
      await axios.delete(`${import.meta.env.VITE_API_URL}/api/queues/user/${tag}`);
      const updatedUsers = {};
      Object.keys(queueUsers).forEach((queueId) => {
        updatedUsers[queueId] = queueUsers[queueId].filter((u) => u.tag !== tag);
      });
      setQueueUsers(updatedUsers);
    } catch (err) {
      console.error("Error removing user:", err);
    }
  };

  // ⚙️ Optimize Queue
  useEffect(() => {
  const interval = setInterval(() => fetchUserStats(), 10000); // refresh every 10 sec
  return () => clearInterval(interval);
}, []);


// Also call fetchQueues after optimize
const handleOptimizeQueue = async (queueId) => {
  try {
    let currentLocation = null;
    if (navigator.geolocation) {
      await new Promise((resolve) => {
        navigator.geolocation.getCurrentPosition(
          (pos) => {
            currentLocation = {
              latitude: pos.coords.latitude,
              longitude: pos.coords.longitude,
            };
            resolve();
          },
          () => resolve()
        );
      });
    }

    const { data } = await axios.post(
      `${import.meta.env.VITE_API_URL}/api/queues/${queueId}/optimize`,
      { queueLocation: currentLocation }
    );

    if (data.success) {
      await fetchQueues(); // ✅ Re-fetch to get updated stats + order
      alert("✅ Queue optimized successfully!");
    }
  } catch (err) {
    console.error("Optimization failed:", err);
    alert("Failed to optimize queue. Check server logs.");
  }
};




  // 🔄 Revert Queue
  const handleRevertQueue = async (queueId) => {
  try {
    const { data } = await axios.post(`${import.meta.env.VITE_API_URL}/api/queues/${queueId}/revert`);
    if (data.success) {
      await fetchQueues(); // ✅ Re-fetch original order & recalculated ETA
      alert("✅ Queue reverted to original order!");
    }
  } catch (err) {
    console.error("Revert failed:", err);
    alert("Failed to revert queue. Check server logs.");
  }
};




  // 🎯 Drag logic
  const handleDragStart = (queueId, user) => setDraggingUser({ queueId, user });
  const handleDrop = (queueId, targetIndex) => {
    if (!draggingUser || draggingUser.queueId !== queueId) return;
    const users = [...(queueUsers[queueId] || [])];
    const draggedIndex = users.findIndex((u) => u.token === draggingUser.user.token);
    const [movedUser] = users.splice(draggedIndex, 1);
    users.splice(targetIndex, 0, movedUser);
    updateQueueUsers(queueId, users);
    setDraggingUser(null);
  };

  // 🟡 Priority colors
  const getPriorityColor = (priority) => {
    switch (priority) {
      case "high": return "bg-red-100 border-red-300";
      case "normal": return "bg-yellow-100 border-yellow-300";
      case "least": return "bg-green-100 border-green-300";
      default: return "bg-gray-100 border-gray-300";
    }
  };

  return (
    <div className="p-6">
      <h2 className="text-3xl font-bold mb-8 text-gray-800">Queue Dashboard</h2>
      {queues.length === 0 ? (
        <p className="text-gray-600">No queues found.</p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {queues.map((q) => (
            <div key={q._id} className="bg-white p-4 rounded-2xl shadow-md border border-gray-100">
              <h3 className="text-xl font-semibold mb-2 text-blue-700">{q.queueName}</h3>
              <p className="text-gray-600 mb-4">{q.description}</p>

              <button onClick={() => handleOptimizeQueue(q._id)} className="bg-green-500 text-white px-3 py-1 rounded-lg">Optimize</button>
              <button onClick={() => handleRevertQueue(q._id)} className="bg-gray-500 text-white px-3 py-1 rounded-lg ml-2">Revert</button>
              <button onClick={() => handleNotifyTop(q._id)} className="bg-blue-500 text-white px-3 py-1 rounded-lg ml-2">Notify Top 2 Users 🔔</button>

              {(queueUsers[q._id] || []).length === 0 ? (
                <p className="text-gray-500 text-sm italic">No users yet.</p>
              ) : (
                (queueUsers[q._id] || []).map((u, i) => (
                  <div
                    key={u.token}
                    draggable
                    onDragStart={() => handleDragStart(q._id, u)}
                    onDrop={() => handleDrop(q._id, i)}
                    onDragOver={(e) => e.preventDefault()}
                    onMouseEnter={() => setHoveredUser(u.token)}
                    onMouseLeave={() => setHoveredUser(null)}
                    className={`group border rounded-lg px-4 py-3 flex flex-col justify-between transition-all duration-300 hover:scale-[1.01] cursor-grab ${getPriorityColor(u.priority)} ${u.completed ? "opacity-60" : ""}`}
                  >
                    <div className="flex justify-between items-center">
                      <div className="flex flex-col">
                        <span className="font-semibold text-gray-800">{i + 1}. {u.name || "Anonymous"}</span>
                        <span className="text-xs text-gray-600">{u.notificationMode}: {u.contact}</span>
                      </div>
                      <ChevronDown size={16} className={`text-gray-500 transition-transform ${hoveredUser === u.token ? "rotate-180" : ""}`} />
                    </div>

                    {hoveredUser === u.token && (
                      <div className="text-xs text-gray-700 bg-white mt-2 rounded-lg p-2 border border-gray-200 shadow-sm space-y-1">
                        <div className="flex items-center justify-between">
                          <span><strong>Tag:</strong> {u.tag}</span>
                          <button onClick={() => navigator.clipboard.writeText(u.tag)} className="ml-2 text-blue-600 hover:text-blue-800 text-sm" title="Copy Tag">Copy</button>
                        </div>
                        <p><strong>Purpose:</strong> {u.purpose || "N/A"}</p>
                        <p><strong>Preferred Slot:</strong> {u.preferredStart} - {u.preferredEnd}</p>
                        <p><strong>Joined:</strong> {new Date(u.joinedAt).toLocaleTimeString()}</p>
                      </div>
                    )}

                    <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition mt-2">
                      <button title="Notify" onClick={() => handleNotify(u.tag)} className="p-1 bg-blue-100 rounded hover:bg-blue-200"><Bell size={16} className="text-blue-700" /></button>
                      <button title="Move Front" onClick={() => handleMoveFront(q._id, u.tag)} className="p-1 bg-purple-100 rounded hover:bg-purple-200"><ArrowUp size={16} className="text-blue-700" /></button>
                      <button title="Move Back" onClick={() => handleMoveBack(q._id, u.tag)} className="p-1 bg-purple-100 rounded hover:bg-purple-200"><ArrowDown size={16} className="text-blue-700" /></button>
                      <button title="Mark Completed" onClick={() => handleComplete(u.tag)} className="p-1 bg-green-100 rounded hover:bg-green-200"><CheckCircle size={16} className="text-green-700" /></button>
                      <button title="Remove" onClick={() => handleRemove(u.tag)} className="p-1 bg-red-100 rounded hover:bg-red-200"><XCircle size={16} className="text-red-700" /></button>
                    </div>
                  </div>
                ))
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
