import axios from "axios";
import { useState } from "react";
import { generateToken, generateTag } from "../utils/queueUtils";

export default function QueueJoinForm({ queueId, onJoin }) {
  const [formData, setFormData] = useState({
    name: "",
    purpose: "",
    preferredStart: "",
    preferredEnd: "",
    priority: "normal",
    notificationMode: "",
    contact: "",
    location: null,
  });

  const [locationStatus, setLocationStatus] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleLocationAccess = () => {
    if (!navigator.geolocation) {
      setLocationStatus("❌ Geolocation not supported by your browser.");
      return;
    }

    setLocationStatus("⏳ Getting your location...");
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setFormData((prev) => ({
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

  const handleSubmit = async (e) => {
    e.preventDefault();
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
      // Make sure your backend route exists: POST /api/queues/:queueId/users
      const response = await axios.post(
        `${import.meta.env.VITE_API_URL}/queues/${queueId}/users`,
        userData
      );

      if (response.status === 201) {
        onJoin(userData); // Pass the new user back to parent
      } else {
        setError("Failed to join queue. Try again.");
      }
    } catch (err) {
      console.error("Error joining queue:", err);
      if (err.response?.data?.message) setError(err.response.data.message);
      else setError("Server error. Please try later.");
    }

    setLoading(false);
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-white p-6 rounded-2xl shadow-lg max-w-lg mx-auto space-y-4"
    >
      <h2 className="text-2xl font-semibold text-gray-800 text-center">
        Join the Queue
      </h2>

      {error && <p className="text-red-500 text-sm">{error}</p>}

      <input
        type="text"
        name="name"
        value={formData.name}
        onChange={handleChange}
        placeholder="Your Full Name"
        required
        className="w-full px-4 py-2 border rounded-lg focus:ring focus:ring-blue-200"
      />

      <select
        name="purpose"
        value={formData.purpose}
        onChange={handleChange}
        required
        className="w-full px-4 py-2 border rounded-lg focus:ring focus:ring-blue-200"
      >
        <option value="">Select Purpose</option>
        <option value="inquiry">Inquiry</option>
        <option value="registration">Registration</option>
        <option value="complaint">Complaint</option>
        <option value="service">Service Request</option>
      </select>

      <div className="flex gap-2">
        <input
          type="time"
          name="preferredStart"
          value={formData.preferredStart}
          onChange={handleChange}
          className="flex-1 border rounded-lg px-4 py-2"
        />
        <input
          type="time"
          name="preferredEnd"
          value={formData.preferredEnd}
          onChange={handleChange}
          className="flex-1 border rounded-lg px-4 py-2"
        />
      </div>

      <select
        name="priority"
        value={formData.priority}
        onChange={handleChange}
        className="w-full px-4 py-2 border rounded-lg focus:ring focus:ring-blue-200"
      >
        <option value="least">Least Priority</option>
        <option value="normal">Normal</option>
        <option value="high">High</option>
      </select>

      <select
        name="notificationMode"
        value={formData.notificationMode}
        onChange={handleChange}
        required
        className="w-full px-4 py-2 border rounded-lg focus:ring focus:ring-blue-200"
      >
        <option value="">Select Mode of Notification</option>
        <option value="email">Email</option>
        <option value="phone">Phone</option>
      </select>

      {formData.notificationMode === "email" && (
        <input
          type="email"
          name="contact"
          value={formData.contact}
          onChange={handleChange}
          placeholder="Enter your Email"
          required
          className="w-full px-4 py-2 border rounded-lg focus:ring focus:ring-blue-200"
        />
      )}

      {formData.notificationMode === "phone" && (
        <input
          type="tel"
          name="contact"
          value={formData.contact}
          onChange={handleChange}
          placeholder="Enter your Phone Number"
          required
          className="w-full px-4 py-2 border rounded-lg focus:ring focus:ring-blue-200"
        />
      )}

      <div className="flex flex-col items-start gap-2">
        <button
          type="button"
          onClick={handleLocationAccess}
          className="bg-gray-100 text-blue-700 border border-blue-400 px-4 py-2 rounded-lg hover:bg-blue-50 transition"
        >
          📍 Allow Location Access
        </button>
        <p className="text-sm text-gray-600">{locationStatus}</p>
      </div>

      <button
        type="submit"
        disabled={loading}
        className={`w-full ${
          loading ? "bg-gray-400" : "bg-blue-600 hover:bg-blue-700"
        } text-white py-2 rounded-lg transition`}
      >
        {loading ? "Joining..." : "Join Queue"}
      </button>
    </form>
  );
}
