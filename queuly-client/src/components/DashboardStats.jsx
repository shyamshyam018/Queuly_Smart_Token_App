import axios from "axios";
import { useEffect, useState } from "react";
import { CheckCircle, XCircle, Bell, ArrowLeftRight, ChevronDown } from "lucide-react";

export default function DashboardStats() {
  const [queues, setQueues] = useState([]);
  const [queueUsers, setQueueUsers] = useState({});
  const [draggingUser, setDraggingUser] = useState(null);
  const [hoveredUser, setHoveredUser] = useState(null);

  // Fetch queues with users
  useEffect(() => {
    const fetchQueues = async () => {
      try {
        const { data } = await axios.get(`${import.meta.env.VITE_API_URL}/queues/with-users`);
        setQueues(data.queues);

        const usersObj = {};
        data.queues.forEach(q => {
          usersObj[q._id] = q.users || [];
        });
        setQueueUsers(usersObj);
      } catch (err) {
        console.error("Error fetching queues:", err);
      }
    };
    fetchQueues();
  }, []);



  // Update users in DB
  const updateQueueUsers = async (queueId, updatedUsers) => {
    setQueueUsers(prev => ({ ...prev, [queueId]: updatedUsers }));
    try {
      await axios.patch(`${import.meta.env.VITE_API_URL}/queues/${queueId}/users`, { users: updatedUsers });
    } catch (err) {
      console.error("Error updating users:", err);
    }
  };


  // ✅ Drag logic
  const handleDragStart = (queueId, user) => setDraggingUser({ queueId, user });
  const handleDrop = (targetQueueId, targetIndex) => {
    if (!draggingUser) return;
    const { queueId: sourceQueueId, user } = draggingUser;

    const sourceUsers = [...(queueUsers[sourceQueueId] || [])];
    const targetUsers = [...(queueUsers[targetQueueId] || [])];

    const updatedSource = sourceUsers.filter((u) => u.token !== user.token);
    targetUsers.splice(targetIndex, 0, user);

    updateQueueUsers(sourceQueueId, updatedSource);
    updateQueueUsers(targetQueueId, targetUsers);
    setDraggingUser(null);
  };

  // ✅ Queue actions
  const handleRemove = (queueId, token) => {
    const updated = (queueUsers[queueId] || []).filter((u) => u.token !== token);
    updateQueueUsers(queueId, updated);
  };

  const handleComplete = (queueId, token) => {
    const updated = (queueUsers[queueId] || []).map((u) =>
      u.token === token ? { ...u, completed: true } : u
    );
    updateQueueUsers(queueId, updated);
  };

  const handleMoveBack = (queueId, token) => {
    const users = [...(queueUsers[queueId] || [])];
    const index = users.findIndex((u) => u.token === token);
    if (index < users.length - 1) {
      [users[index], users[index + 1]] = [users[index + 1], users[index]];
      updateQueueUsers(queueId, users);
    }
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case "high":
        return "bg-red-100 border-red-300";
      case "normal":
        return "bg-yellow-100 border-yellow-300";
      case "least":
        return "bg-green-100 border-green-300";
      default:
        return "bg-gray-100 border-gray-300";
    }
  };

  // ✅ JSX Rendering
  return (
    <div className="p-6">
      <h2 className="text-3xl font-bold mb-8 text-gray-800">Queue Dashboard</h2>

      {queues.length === 0 ? (
        <p className="text-gray-600">No queues found. Please create one first.</p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {queues.map((q) => (
            <div
              key={q._id}
              className="bg-white p-4 rounded-2xl shadow-md border border-gray-100"
            >
              <h3 className="text-xl font-semibold mb-2 text-blue-700">{q.queueName}</h3>
              <p className="text-gray-600 mb-4">{q.description}</p>

              <div className="space-y-2">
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
                      className={`group border rounded-lg px-4 py-3 flex flex-col justify-between transition-all duration-300 ease-in-out transform hover:scale-[1.01] cursor-grab overflow-hidden ${getPriorityColor(
                        u.priority
                      )} ${u.completed ? "opacity-60" : ""}`}
                    >
                      {/* Main row - always visible */}
                      <div className="flex justify-between items-center">
                        <div className="flex flex-col">
                          <span className="font-semibold text-gray-800">
                            {i + 1}. {u.name || "Anonymous"}
                          </span>
                          <span className="text-xs text-gray-600 truncate">
                            {u.purpose || "No details"} — {u.notificationMode}: {u.contact}
                          </span>
                        </div>
                        <ChevronDown
                          size={16}
                          className={`text-gray-500 transition-transform ${
                            hoveredUser === u.token ? "rotate-180" : ""
                          }`}
                        />
                      </div>

                      {/* Hover-expanded section */}
                      <div
                        className={`transition-all duration-300 overflow-hidden ${
                          hoveredUser === u.token
                            ? "max-h-40 mt-2 opacity-100"
                            : "max-h-0 opacity-0"
                        }`}
                      >
                        <div className="text-xs text-gray-700 bg-white rounded-lg p-2 border border-gray-200 shadow-sm">
                          <p><strong>Tag:</strong> {u.tag || "N/A"}</p>
                          <p>
                            <strong>Preferred Slot:</strong>{" "}
                            {u.preferredStart || "N/A"} - {u.preferredEnd || "N/A"}
                          </p>
                          <p>
                            <strong>Joined At:</strong>{" "}
                            {u.joinedAt ? new Date(u.joinedAt).toLocaleTimeString() : "N/A"}
                          </p>
                          <p><strong>Priority:</strong> {u.priority}</p>
                        </div>
                      </div>

                      {/* Hover Actions */}
                      <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition mt-2">
                        <button title="Notify" className="p-1 bg-blue-100 rounded hover:bg-blue-200">
                          <Bell size={16} className="text-blue-700" />
                        </button>
                        <button
                          title="Move Back"
                          onClick={() => handleMoveBack(q._id, u.token)}
                          className="p-1 bg-yellow-100 rounded hover:bg-yellow-200"
                        >
                          <ArrowLeftRight size={16} className="text-yellow-700" />
                        </button>
                        <button
                          title="Mark Completed"
                          onClick={() => handleComplete(q._id, u.token)}
                          className="p-1 bg-green-100 rounded hover:bg-green-200"
                        >
                          <CheckCircle size={16} className="text-green-700" />
                        </button>
                        <button
                          title="Remove"
                          onClick={() => handleRemove(q._id, u.token)}
                          className="p-1 bg-red-100 rounded hover:bg-red-200"
                        >
                          <XCircle size={16} className="text-red-700" />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
