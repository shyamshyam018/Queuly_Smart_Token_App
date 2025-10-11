import axios from "axios";
import { useState, useEffect } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";

export default function QRGenerator({ setQueues }) {
  const [form, setForm] = useState({
    queueName: "",
    description: "",
    startTime: "",
    endTime: "",
    avgTime: "",
    maxTokens: "",
    notifyType: "call",
    priority: "normal",
  });

  const [location, setLocation] = useState({ latitude: "", longitude: "" });
  const [successMessage, setSuccessMessage] = useState("");
  const [warning, setWarning] = useState("");
  const [isEditing, setIsEditing] = useState(false);

  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const editId = searchParams.get("editId");

  // 🌍 Get current location from browser
  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setLocation({
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
          });
        },
        (error) => {
          console.error("Error fetching location:", error);
          alert("⚠️ Please enable location access for better accuracy.");
        }
      );
    } else {
      alert("Geolocation not supported by your browser.");
    }
  }, []);

  // ⏳ Load queue details if editing
  useEffect(() => {
    const fetchQueue = async () => {
      if (!editId) return;

      try {
        const { data } = await axios.get(
          `${import.meta.env.VITE_API_URL}/api/queues/${editId}`
        );

        if (data.success) {
          setForm({
            queueName: data.queue.queueName,
            description: data.queue.description,
            startTime: data.queue.startTime,
            endTime: data.queue.endTime,
            avgTime: data.queue.avgTime,
            maxTokens: data.queue.maxTokens,
            notifyType: data.queue.notifyType,
            priority: data.queue.priority,
          });

          setIsEditing(true);

          // ⚠️ Warn if users already joined
          const userRes = await axios.get(
            `${import.meta.env.VITE_API_URL}/api/queues/${editId}/users`
          );
          if (userRes.data.users.length > 0) {
            setWarning(
              "⚠️ Users have already joined this queue. Editing may disrupt the queue’s functioning."
            );
          }
        }
      } catch (err) {
        console.error("Error fetching queue for edit:", err);
      }
    };

    fetchQueue();
  }, [editId]);

  // 🔄 Form Change Handler
  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm({ ...form, [name]: value });
  };

  // 💾 Submit (Create or Update)
  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const token = localStorage.getItem("token");
      const headers = { Authorization: `Bearer ${token}` };

      // Combine form with location
      const finalForm = { ...form, location };

      let response;
      if (isEditing) {
        // 🧩 Edit Queue
        response = await axios.patch(
          `${import.meta.env.VITE_API_URL}/api/queues/${editId}`,
          finalForm,
          { headers }
        );
      } else {
        // 🆕 Create Queue
        response = await axios.post(
          `${import.meta.env.VITE_API_URL}/api/queues`,
          finalForm,
          { headers }
        );
      }

      const data = response.data;
      if (data.success) {
        setSuccessMessage(
          `Queue "${data.queue.queueName}" ${
            isEditing ? "updated" : "created"
          } successfully!`
        );

        if (!isEditing) {
          setQueues((prev) => [...prev, data.queue]);
          setForm({
            queueName: "",
            description: "",
            startTime: "",
            endTime: "",
            avgTime: "",
            maxTokens: "",
            notifyType: "call",
            priority: "normal",
          });
        }

        setTimeout(() => navigate("/admin"), 1500);
      }
    } catch (err) {
      console.error("Error submitting form:", err);
      alert("Something went wrong while saving the queue. Please try again.");
    }
  };

  return (
    <div>
      <h2 className="text-2xl font-semibold mb-6 text-center">
        {isEditing ? "✏️ Edit Queue Details" : "🧾 Generate QR Queue"}
      </h2>

      {warning && (
        <div className="bg-yellow-200 text-yellow-900 p-3 rounded-lg mb-4">
          {warning}
        </div>
      )}

      {successMessage && (
        <div className="bg-green-500 text-white px-4 py-2 rounded-md mb-4">
          {successMessage}
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="bg-white p-6 rounded-xl shadow-md space-y-4 max-w-xl mx-auto"
      >
        <input
          type="text"
          name="queueName"
          value={form.queueName}
          onChange={handleChange}
          placeholder="Queue Name"
          className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-400"
          required
        />

        <textarea
          name="description"
          value={form.description}
          onChange={handleChange}
          placeholder="Description"
          className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-400"
          rows={3}
        />

        <div className="flex gap-4">
          <input
            type="time"
            name="startTime"
            value={form.startTime}
            onChange={handleChange}
            className="flex-1 px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-400"
            required
          />
          <input
            type="time"
            name="endTime"
            value={form.endTime}
            onChange={handleChange}
            className="flex-1 px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-400"
            required
          />
        </div>

        <input
          type="number"
          name="avgTime"
          value={form.avgTime}
          onChange={handleChange}
          placeholder="Average Time per User (minutes)"
          className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-400"
          required
        />

        <input
          type="number"
          name="maxTokens"
          value={form.maxTokens}
          onChange={handleChange}
          placeholder="Max Tokens / Users"
          className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-400"
          required
        />

        <select
          name="notifyType"
          value={form.notifyType}
          onChange={handleChange}
          className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-400"
        >
          <option value="call">Call</option>
          <option value="text">Text</option>
          <option value="both">Call + Text</option>
        </select>

        <select
          name="priority"
          value={form.priority}
          onChange={handleChange}
          className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-400"
        >
          <option value="normal">Normal</option>
          <option value="high">High</option>
          <option value="low">Low</option>
        </select>

        {/* 🌍 Display fetched location (readonly) */}
        {location.latitude && (
          <div className="text-sm text-gray-600">
            📍 Location Captured: {location.latitude.toFixed(4)},{" "}
            {location.longitude.toFixed(4)}
          </div>
        )}

        <button
          type="submit"
          className="w-full bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 transition"
        >
          {isEditing ? "Update Queue" : "Save Queue & Generate QR"}
        </button>
      </form>
    </div>
  );
}
