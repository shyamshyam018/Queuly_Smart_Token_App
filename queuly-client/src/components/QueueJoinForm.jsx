import { useState } from "react";
import { generateToken, generateTag, saveUserToQueue } from "../utils/queueUtils";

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

  // Handle input changes
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  // Handle location permission and get coordinates
  const handleLocationAccess = () => {
    if (!navigator.geolocation) {
      setLocationStatus("❌ Geolocation not supported by your browser.");
      return;
    }

    setLocationStatus("⏳ Getting your location...");
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const coords = {
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
        };
        setFormData((prev) => ({ ...prev, location: coords }));
        setLocationStatus("✅ Location captured successfully!");
      },
      (error) => {
        setLocationStatus("❌ Permission denied or unable to fetch location.");
        console.error(error);
      }
    );
  };

  // Submit handler
  const handleSubmit = (e) => {
    e.preventDefault();
    setLoading(true);

    const token = generateToken();
    const tag = generateTag();

    const userData = {
      ...formData,
      token,
      tag,
      joinedAt: new Date().toISOString(),
    };

    saveUserToQueue(queueId, userData);
    onJoin(userData);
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

      {/* Name */}
      <input
        type="text"
        name="name"
        value={formData.name}
        onChange={handleChange}
        placeholder="Your Full Name"
        required
        className="w-full px-4 py-2 border rounded-lg focus:ring focus:ring-blue-200"
      />

      {/* Purpose */}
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

      {/* Preferred Time Slot */}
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

      {/* Priority */}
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

      {/* Notification Mode */}
      <div>
        <label className="block font-medium text-gray-700 mb-1">
          Mode of Notification
        </label>
        <select
          name="notificationMode"
          value={formData.notificationMode}
          onChange={handleChange}
          required
          className="w-full px-4 py-2 border rounded-lg focus:ring focus:ring-blue-200"
        >
          <option value="">Select Mode</option>
          <option value="email">Email</option>
          <option value="phone">Phone</option>
        </select>
      </div>

      {/* Conditional Contact Input */}
      {formData.notificationMode === "email" && (
        <input
          type="email"
          name="contact"
          value={formData.contact}
          onChange={handleChange}
          placeholder="Enter your Email Address"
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

      {/* Location Access */}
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

      {/* Submit Button */}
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
