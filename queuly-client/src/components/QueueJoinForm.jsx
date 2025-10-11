import axios from "axios";
import { useState, useEffect } from "react";
import { generateToken, generateTag } from "../utils/queueUtils";
import QueueUserAnalytics from "./QueueUserAnalytics";

export default function QueueJoinForm({ queueId, onJoin }) {
  const [queue, setQueue] = useState(null); // queue fetched from backend
  const [users, setUsers] = useState([]);   // users in the queue
  const [formData, setFormData] = useState({
    name: "",
    purpose: "",
    preferredStart: "",
    preferredEnd: "",
    priority: "normal",
    notificationMode: "",
    contactEmail: "",
    contactPhone: "",
    location: null,
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [locationStatus, setLocationStatus] = useState("");

  // Fetch queue and users from backend
  useEffect(() => {
    const fetchQueue = async () => {
      try {
        const { data: queueData } = await axios.get(`${import.meta.env.VITE_API_URL}/api/queues/${queueId}`);
        if (queueData.success) setQueue(queueData.queue);

        const { data: usersData } = await axios.get(`${import.meta.env.VITE_API_URL}/api/queues/${queueId}/users`);
        if (usersData.success) setUsers(usersData.users);
      } catch (err) {
        console.error(err);
        setError("Unable to load queue data. Please try later.");
      }
    };
    fetchQueue();
  }, [queueId]);

  if (!queue) {
    return (
      <div className="min-h-screen flex justify-center items-center text-gray-600">
        {error || "Loading queue..."}
      </div>
    );
  }

  // Derived states
  const allowedNotifyModes = queue.notifyType === "both"
    ? ["call", "text", "both"]
    : [queue.notifyType];
  const priorityOptions = ["least", "normal", "high"];

  // Queue status
  const getQueueStatus = () => {
    const now = new Date();
    const [endHour, endMin] = queue.endTime.split(":").map(Number);
    const endTime = new Date();
    endTime.setHours(endHour, endMin, 0, 0);

    const joinedCount = users?.length || 0;

    if (now > endTime || joinedCount >= queue.maxTokens) {
      return { text: "Closed / Full", disabled: true, message: "Queue is closed or full" };
    } else if (joinedCount >= queue.maxTokens - 1) {
      return { text: "Almost Full", disabled: false };
    }
    return { text: "Open", disabled: false };
  };
  const status = getQueueStatus();

  // Handle input changes
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => {
      const newData = { ...prev, [name]: value };

      // Auto-sync end time with avgTime
      if (name === "preferredStart" && queue.avgTime) {
        const [hour, min] = value.split(":").map(Number);
        let totalMin = hour * 60 + min + queue.avgTime;
        const newHour = Math.floor(totalMin / 60);
        const newMin = totalMin % 60;
        newData.preferredEnd = `${String(newHour).padStart(2, "0")}:${String(newMin).padStart(2, "0")}`;
      }

      return newData;
    });
  };

  // Handle location
  const handleLocationAccess = () => {
    if (!navigator.geolocation) {
      setLocationStatus("❌ Geolocation not supported by your browser.");
      return;
    }
    setLocationStatus("⏳ Getting your location...");
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setFormData(prev => ({
          ...prev,
          location: {
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
          },
        }));
        setLocationStatus("✅ Location captured successfully!");
      },
      (err) => {
        console.error(err);
        setLocationStatus("❌ Permission denied or unable to fetch location.");
      }
    );
  };

  // Suggested slots
  const suggestedSlots = () => {
    if (!queue.startTime || !queue.endTime || !queue.avgTime) return [];
    const slots = [];
    let [startHour, startMin] = queue.startTime.split(":").map(Number);
    const [endHour, endMin] = queue.endTime.split(":").map(Number);
    let totalMinutes = (endHour - startHour) * 60 + (endMin - startMin);
    let numSlots = Math.floor(totalMinutes / queue.avgTime);
    for (let i = 0; i < numSlots; i++) {
      let hour = startHour + Math.floor((startMin + i * queue.avgTime) / 60);
      let min = (startMin + i * queue.avgTime) % 60;
      slots.push(`${String(hour).padStart(2, "0")}:${String(min).padStart(2, "0")}`);
    }
    return slots;
  };

  // Submit form
  const handleSubmit = async (e) => {
    e.preventDefault();

    // Prevent joining if queue is full or closed
    if (status.disabled) {
      alert(status.message || "Cannot join this queue.");
      return;
    }

    setLoading(true);
    setError("");

    const token = generateToken();
    const tag = generateTag();

    const userData = {
      ...formData,
      token,
      tag,
      joinedAt: new Date().toISOString(),
      completed: false,
    };

    try {
      const response = await axios.post(`${import.meta.env.VITE_API_URL}/api/queues/${queueId}/users`, userData);
      if (response.status === 201) {
        onJoin(userData);
        setUsers(prev => [...prev, userData]); // update local analytics
      } else {
        setError("Failed to join queue. Try again.");
      }
    } catch (err) {
      console.error("Error joining queue:", err);
      setError(err.response?.data?.message || "Server error. Please try later.");
    }
    setLoading(false);
  };

  return (
    <div className="p-2 sm:p-4">
      <QueueUserAnalytics queue={queue} users={users} />

      <form
        onSubmit={handleSubmit}
        className="bg-white p-4 sm:p-6 rounded-2xl shadow-lg max-w-md mx-auto space-y-4 overflow-y-auto"
      >
        <h2 className="text-xl sm:text-2xl font-semibold text-gray-800 text-center">Join the Queue</h2>

        <p className="text-sm text-gray-600">
          Queue: {queue.queueName} | Priority: {queue.priority} | Max Tokens: {queue.maxTokens} | Avg Time: {queue.avgTime} min
        </p>

        <p className={`text-sm font-semibold ${status.disabled ? "text-red-600" : "text-green-600"}`}>
          Status: {status.text}
        </p>

        {error && <p className="text-red-500 text-sm">{error}</p>}

        <input
          type="text"
          name="name"
          value={formData.name}
          onChange={handleChange}
          placeholder="Your Full Name"
          required
          disabled={status.disabled}
          className="w-full px-4 py-2 border rounded-lg focus:ring focus:ring-blue-200"
        />

        <select
          name="purpose"
          value={formData.purpose}
          onChange={handleChange}
          required
          disabled={status.disabled}
          className="w-full px-4 py-2 border rounded-lg focus:ring focus:ring-blue-200"
        >
          <option value="">Select Purpose</option>
          <option value="inquiry">Inquiry</option>
          <option value="registration">Registration</option>
          <option value="complaint">Complaint</option>
          <option value="service">Service Request</option>
        </select>

        <div className="flex flex-col gap-2">
          <label className="text-sm font-medium">Preferred Start Time</label>
          <select
            name="preferredStart"
            value={formData.preferredStart}
            onChange={handleChange}
            required
            disabled={status.disabled}
            className="w-full border rounded-lg px-4 py-2"
          >
            <option value="">Select Start Time</option>
            {suggestedSlots().map(slot => (
              <option key={slot} value={slot}>{slot}</option>
            ))}
          </select>

          <label className="text-sm font-medium">Preferred End Time</label>
          <input
            type="time"
            name="preferredEnd"
            value={formData.preferredEnd}
            onChange={handleChange}
            readOnly
            className="w-full border rounded-lg px-4 py-2 bg-gray-100 cursor-not-allowed"
          />
        </div>

        <select
          name="priority"
          value={formData.priority}
          onChange={handleChange}
          disabled={status.disabled}
          className="w-full px-4 py-2 border rounded-lg focus:ring focus:ring-blue-200"
        >
          {priorityOptions.map(opt => (
            <option key={opt} value={opt}>{opt.charAt(0).toUpperCase() + opt.slice(1)}</option>
          ))}
        </select>

        <select
          name="notificationMode"
          value={formData.notificationMode}
          onChange={handleChange}
          required
          disabled={status.disabled}
          className="w-full px-4 py-2 border rounded-lg focus:ring focus:ring-blue-200"
        >
          <option value="">Select Mode of Notification</option>
          {allowedNotifyModes.map(mode => (
            <option key={mode} value={mode}>{mode.toUpperCase()}</option>
          ))}
        </select>

        {(formData.notificationMode === "call" || formData.notificationMode === "both") && (
          <input
            type="tel"
            name="contactPhone"
            value={formData.contactPhone}
            onChange={handleChange}
            placeholder="Enter your Phone Number"
            required={formData.notificationMode === "call" || (formData.notificationMode === "both" && !formData.contactEmail)}
            disabled={status.disabled}
            className="w-full px-4 py-2 border rounded-lg focus:ring focus:ring-blue-200"
          />
        )}

        {(formData.notificationMode === "text" || formData.notificationMode === "both") && (
          <input
            type="email"
            name="contactEmail"
            value={formData.contactEmail}
            onChange={handleChange}
            placeholder="Enter your Email"
            required={formData.notificationMode === "text" || (formData.notificationMode === "both" && !formData.contactPhone)}
            disabled={status.disabled}
            className="w-full px-4 py-2 border rounded-lg focus:ring focus:ring-blue-200"
          />
        )}

        <button
          type="button"
          onClick={handleLocationAccess}
          disabled={status.disabled}
          className="bg-gray-100 text-blue-700 border border-blue-400 px-4 py-2 rounded-lg hover:bg-blue-50 transition w-full"
        >
          📍 Allow Location Access
        </button>
        <p className="text-sm text-gray-600">{locationStatus}</p>

        <button
          type="submit"
          disabled={loading || status.disabled}
          className={`w-full ${loading || status.disabled ? "bg-gray-400" : "bg-blue-600 hover:bg-blue-700"} text-white py-2 rounded-lg transition`}
        >
          {loading ? "Joining..." : status.disabled ? "Queue Full / Closed" : "Join Queue"}
        </button>
      </form>
    </div>
  );
}
