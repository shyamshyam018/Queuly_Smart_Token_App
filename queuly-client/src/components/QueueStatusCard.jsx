import { useState, useEffect } from "react";
import { Copy, Bell, Clock, Users, RefreshCw, Edit3, Check, XCircle } from "lucide-react";
import axios from "axios";
import { motion, AnimatePresence } from "framer-motion";

export default function QueueStatusCard({ user, onLeave, onComplete, onPriorityChange }) {
  const [copied, setCopied] = useState(false);
  const [loading, setLoading] = useState(false);
  const [refreshedUser, setRefreshedUser] = useState(user);
  const [editingTime, setEditingTime] = useState(false);
  const [preferredStart, setPreferredStart] = useState(user?.preferredStart || "");
  const [preferredEnd, setPreferredEnd] = useState(user?.preferredEnd || "");
  const [confirmLeave, setConfirmLeave] = useState(false);
  const [message, setMessage] = useState(null);
  const [stats, setStats] = useState({ peopleBefore: 0, avgWait: "5 min", eta: "--:--" });

  // 🔄 Copy Tag
  const handleCopy = () => {
    navigator.clipboard.writeText(refreshedUser.tag);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // 🔄 Refresh user data
  const refreshUser = async () => {
    if (!refreshedUser?.tag) return;
    try {
      const res = await axios.get(`${import.meta.env.VITE_API_URL}/api/queues/user/${refreshedUser.tag}`);
      if (res.data.success && res.data.user) {
        setRefreshedUser(res.data.user);
        setPreferredStart(res.data.user.preferredStart || "");
        setPreferredEnd(res.data.user.preferredEnd || "");
      }
    } catch (err) {
      console.error("Error refreshing user:", err);
    }
  };

  // 🧩 Update user fields
  const patchUser = async (updateData) => {
    if (!refreshedUser) return;
    setLoading(true);
    try {
      const res = await axios.patch(`${import.meta.env.VITE_API_URL}/api/queues/user/${refreshedUser.tag}`, updateData);
      if (res.data.success && res.data.user) {
        if (updateData.priority && onPriorityChange) onPriorityChange(updateData.priority);
        if (updateData.completed && onComplete) onComplete(res.data.user);
        if (updateData.priority) showMessage(`Priority updated to ${updateData.priority.toUpperCase()}`);
        if (updateData.completed) showMessage("✅ Queue completed successfully!");
        if (updateData.preferredStart || updateData.preferredEnd) showMessage("🕐 Preferred time updated!");
        await refreshUser();
      }
    } catch (err) {
      console.error("Error updating user:", err);
      showMessage("⚠️ Failed to update. Try again.");
    }
    setLoading(false);
  };

  // ❌ Leave queue
  const handleLeave = async () => {
    if (!refreshedUser) return;
    setLoading(true);
    try {
      await axios.delete(`${import.meta.env.VITE_API_URL}/api/queues/user/${refreshedUser.tag}`);
      const leftHistory = JSON.parse(localStorage.getItem("leftQueues") || "[]");
      leftHistory.push({
        tag: refreshedUser.tag,
        token: refreshedUser.token,
        leftAt: new Date().toISOString(),
        priority: refreshedUser.priority,
      });
      localStorage.setItem("leftQueues", JSON.stringify(leftHistory));

      if (onLeave) onLeave(refreshedUser.tag);
      showMessage("❌ You have left the queue.");
      setRefreshedUser(null);
    } catch (err) {
      console.error("Error leaving queue:", err);
      showMessage("⚠️ Could not leave queue.");
    }
    setConfirmLeave(false);
    setLoading(false);
  };

  // 🕐 Save preferred slot
  const handleSaveTime = async () => {
    await patchUser({ preferredStart, preferredEnd });
    setEditingTime(false);
  };

  // 🔔 Browser notification helper
  const notifyBrowser = (message) => {
    if ("Notification" in window) {
      Notification.requestPermission().then((perm) => {
        if (perm === "granted") new Notification(message);
      });
    }
  };

  // 🔔 Set Reminder
  const handleNotify = async () => {
    const minutes = prompt("Enter reminder time in minutes before slot (e.g., 5, 10, 30):");
    const advanceMinutes = parseInt(minutes);
    if (isNaN(advanceMinutes)) return alert("Invalid number");
    try {
      await axios.post(`${import.meta.env.VITE_API_URL}/api/queues/user/${refreshedUser.tag}/notify`, { advanceMinutes });
      notifyBrowser(`🔔 Reminder set for ${advanceMinutes} mins before your slot.`);
      showMessage(`🔔 Reminder set for ${advanceMinutes} mins before slot.`);
    } catch (err) {
      console.error(err);
      showMessage("⚠️ Failed to notify user.");
    }
  };

  // ✅ Toast message
  const showMessage = (msg) => {
    setMessage(msg);
    setTimeout(() => setMessage(null), 2500);
  };

  // 📊 Fetch queue stats periodically
  useEffect(() => {
    const fetchStats = async () => {
      if (!refreshedUser?.queueId || !refreshedUser?._id) return;
      try {
        const res = await axios.get(
          `${import.meta.env.VITE_API_URL}/api/queues/${refreshedUser.queueId}/stats/${refreshedUser._id}`
        );
        if (res.data.success) setStats(res.data.stats);
      } catch (err) {
        console.error("Failed to fetch queue stats:", err);
      }
    };

    fetchStats();
    const interval = setInterval(fetchStats, 15000);
    return () => clearInterval(interval);
  }, [refreshedUser]);

  if (!refreshedUser)
    return (
      <div className="flex justify-center items-center min-h-screen bg-gray-100">
        <p className="text-gray-600">You are not in a queue.</p>
      </div>
    );

  return (
    <div className="flex justify-center items-center min-h-screen bg-gradient-to-b from-gray-100 to-gray-200 p-4 relative">

      {/* ✅ Toast */}
      <AnimatePresence>
        {message && (
          <motion.div
            initial={{ opacity: 0, y: -40 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -40 }}
            className="absolute top-4 bg-green-600 text-white px-4 py-2 rounded-lg shadow-lg"
          >
            {message}
          </motion.div>
        )}
      </AnimatePresence>

      <div className="bg-white rounded-2xl shadow-xl p-6 w-full max-w-md text-center border border-gray-200">

        {/* Header */}
        <div className="flex justify-between items-center mb-3">
          <h2 className="text-2xl font-bold text-green-600">✅ Queue Status</h2>
          <button
            onClick={refreshUser}
            className="text-gray-600 hover:text-green-600 transition"
            title="Refresh"
          >
            <RefreshCw size={22} />
          </button>
        </div>

        <p className="text-gray-600 mb-4">Your current queue details</p>

        {/* Queue Info */}
        <div className="bg-green-50 p-4 rounded-lg mb-4 text-left">
          <p><strong>Token:</strong> {refreshedUser.token}</p>
          <p className="flex items-center justify-between mt-1">
            <span><strong>Tag:</strong> {refreshedUser.tag}</span>
            <button onClick={handleCopy} className="text-sm text-blue-600 flex items-center gap-1 hover:underline">
              <Copy size={16} /> {copied ? "Copied!" : "Copy"}
            </button>
          </p>
          <p><strong>Priority:</strong> {refreshedUser.priority}</p>

          {/* Preferred Slot */}
          <div className="flex items-center justify-between mt-2">
            <div>
              <strong>Preferred Slot:</strong>{" "}
              {editingTime ? (
                <div className="flex gap-2 mt-1">
                  <input
                    type="time"
                    value={preferredStart}
                    onChange={(e) => setPreferredStart(e.target.value)}
                    className="border rounded-md px-2 py-1 text-sm"
                  />
                  <input
                    type="time"
                    value={preferredEnd}
                    onChange={(e) => setPreferredEnd(e.target.value)}
                    className="border rounded-md px-2 py-1 text-sm"
                  />
                </div>
              ) : (
                <span>{refreshedUser.preferredStart} → {refreshedUser.preferredEnd}</span>
              )}
            </div>

            {editingTime ? (
              <button onClick={handleSaveTime} className="text-green-600 hover:text-green-800" title="Save Time">
                <Check size={18} />
              </button>
            ) : (
              <button onClick={() => setEditingTime(true)} className="text-blue-600 hover:text-blue-800" title="Edit Time">
                <Edit3 size={18} />
              </button>
            )}
          </div>
        </div>

        {/* Queue Stats */}
        <div className="grid grid-cols-3 gap-3 text-sm text-gray-700 mb-4">
          <div className="bg-gray-50 rounded-lg p-3 flex flex-col items-center">
            <Users className="text-green-500 mb-1" size={20} />
            <strong>{stats?.peopleBefore || 0}</strong>
            <span>Before You</span>
          </div>
          <div className="bg-gray-50 rounded-lg p-3 flex flex-col items-center">
            <Clock className="text-yellow-500 mb-1" size={20} />
            <strong>{stats?.avgWait || "5 min"}</strong>
            <span>Avg Wait</span>
          </div>
          <div className="bg-gray-50 rounded-lg p-3 flex flex-col items-center">
            <Clock className="text-blue-500 mb-1" size={20} />
            <strong>{stats?.eta || "--:--"}</strong>
            <span>ETA</span>
          </div>
        </div>

        {/* Reminder */}
        <button
          onClick={handleNotify}
          disabled={loading}
          className="bg-blue-500 text-white w-full py-2 rounded-lg flex items-center justify-center gap-2 mb-4 hover:bg-blue-600 transition"
        >
          <Bell size={18} /> Set Reminder
        </button>

        {/* Priority Buttons */}
        <div className="flex justify-between mb-3">
          <button
            disabled={loading}
            onClick={() => patchUser({ priority: "high" })}
            className="bg-yellow-500 text-white px-4 py-2 rounded-lg w-[48%] hover:bg-yellow-600 transition"
          >
            ↑ Increase Priority
          </button>
          <button
            disabled={loading}
            onClick={() => patchUser({ priority: "least" })}
            className="bg-yellow-500 text-white px-4 py-2 rounded-lg w-[48%] hover:bg-yellow-600 transition"
          >
            ↓ Decrease Priority
          </button>
        </div>

        {/* Queue Actions */}
        <div className="flex justify-between">
          <button
            disabled={loading}
            onClick={() => patchUser({ completed: true })}
            className="bg-green-600 text-white px-4 py-2 rounded-lg w-[48%] hover:bg-green-700 transition"
          >
            Mark Complete
          </button>
          <button
            disabled={loading}
            onClick={() => setConfirmLeave(true)}
            className="bg-red-600 text-white px-4 py-2 rounded-lg w-[48%] hover:bg-red-700 transition"
          >
            Leave Queue
          </button>
        </div>
      </div>

      {/* ⚠️ Confirm Leave Modal */}
      <AnimatePresence>
        {confirmLeave && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-black bg-opacity-40 flex justify-center items-center"
          >
            <div className="bg-white p-6 rounded-xl shadow-xl text-center w-80">
              <XCircle className="text-red-500 mx-auto mb-3" size={40} />
              <p className="text-gray-700 mb-4">Are you sure you want to leave the queue?</p>
              <div className="flex justify-center gap-3">
                <button onClick={handleLeave} className="bg-red-600 text-white px-4 py-2 rounded-lg">Yes, Leave</button>
                <button onClick={() => setConfirmLeave(false)} className="bg-gray-300 px-4 py-2 rounded-lg">Cancel</button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
