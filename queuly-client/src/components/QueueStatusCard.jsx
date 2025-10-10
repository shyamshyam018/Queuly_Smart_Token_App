import { useState } from "react";
import { Copy, Bell, Clock, Users } from "lucide-react";

export default function QueueStatusCard({ user, stats, onLeave, onComplete, onPriorityChange }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(user.tag);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="flex justify-center items-center min-h-screen bg-gradient-to-b from-gray-100 to-gray-200 p-4">
      <div className="bg-white rounded-2xl shadow-xl p-6 w-full max-w-md text-center border border-gray-200">
        
        {/* Header */}
        <h2 className="text-2xl font-bold text-green-600 mb-2">✅ Joined Queue Successfully!</h2>
        <p className="text-gray-600 mb-4">Here’s your current queue status</p>

        {/* Queue Info */}
        <div className="bg-green-50 p-4 rounded-lg mb-4 text-left">
          <p><strong>Token:</strong> {user.token}</p>
          <p className="flex items-center justify-between mt-1">
            <span><strong>Tag:</strong> {user.tag}</span>
            <button onClick={handleCopy} className="text-sm text-blue-600 flex items-center gap-1 hover:underline">
              <Copy size={16} /> {copied ? "Copied!" : "Copy"}
            </button>
          </p>
          <p><strong>Priority:</strong> {user.priority}</p>
          <p><strong>Preferred Slot:</strong> {user.preferredStart} - {user.preferredEnd}</p>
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
            <strong>{stats?.eta || "12:30 PM"}</strong>
            <span>ETA</span>
          </div>
        </div>

        {/* Reminder Button */}
        <button
          onClick={() => alert("Reminder set! (placeholder)")}
          className="bg-blue-500 text-white w-full py-2 rounded-lg flex items-center justify-center gap-2 mb-4 hover:bg-blue-600 transition"
        >
          <Bell size={18} /> Set Reminder
        </button>

        {/* Priority Actions */}
        <div className="flex justify-between mb-3">
          <button
            onClick={() => onPriorityChange("increase")}
            className="bg-yellow-500 text-white px-4 py-2 rounded-lg w-[48%] hover:bg-yellow-600 transition"
          >
            ↑ Increase Priority
          </button>
          <button
            onClick={() => onPriorityChange("decrease")}
            className="bg-yellow-500 text-white px-4 py-2 rounded-lg w-[48%] hover:bg-yellow-600 transition"
          >
            ↓ Decrease Priority
          </button>
        </div>

        {/* Queue Actions */}
        <div className="flex justify-between">
          <button
            onClick={onComplete}
            className="bg-green-600 text-white px-4 py-2 rounded-lg w-[48%] hover:bg-green-700 transition"
          >
            Mark Complete
          </button>
          <button
            onClick={onLeave}
            className="bg-red-600 text-white px-4 py-2 rounded-lg w-[48%] hover:bg-red-700 transition"
          >
            Leave Queue
          </button>
        </div>

      </div>
    </div>
  );
}
