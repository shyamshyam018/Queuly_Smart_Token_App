import { useParams } from "react-router-dom";
import { useEffect, useState } from "react";
import UserSidebar from "../components/UserSidebar";

export default function UserDashboard() {
  const { queueId } = useParams();
  const [queue, setQueue] = useState(null);
  const [userInfo, setUserInfo] = useState({
    name: "",
    purpose: "",
    timeSlot: "",
    priority: "least",
    contactMethod: "none",
    email: "",
    phone: "",
    locationAccess: false,
  });
  const [submitted, setSubmitted] = useState(false);
  const [userToken, setUserToken] = useState(null);

  useEffect(() => {
  const savedQueues = JSON.parse(localStorage.getItem("queues") || "[]");
  const currentQueue = savedQueues.find((q) => q.id === Number(queueId));
  setQueue(currentQueue);
  console.log("queueId from URL:", queueId, typeof queueId);
console.log("saved queue IDs:", savedQueues.map(q => q.id + " (" + typeof q.id + ")"));

}, [queueId]);

 const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setUserInfo(prev => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value
    }));
  };


  const handleSubmit = (e) => {
    e.preventDefault();

    const isSkipped = !userInfo.name && !userInfo.purpose && !userInfo.timeSlot;
    const token = isSkipped ? `Token-${Date.now().toString().slice(-4)}` : userInfo.name;

    setUserToken(token);

    const savedUsers = JSON.parse(localStorage.getItem(`queueUsers-${queueId}`) || "[]");
    const newUser = {
      ...userInfo,
      token,
      joinTime: new Date().toISOString(),
    };
    localStorage.setItem(`queueUsers-${queueId}`, JSON.stringify([...savedUsers, newUser]));

    setSubmitted(true);
  };




  if (!queue) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100">
        <p className="text-gray-500">Queue not found.</p>
      </div>
    );
  }
  
  return (
    <div className="flex min-h-screen">
      <UserSidebar />
      <div className="flex-1 p-6 bg-gray-100">
        <h1 className="text-2xl font-bold mb-4">{queue.queueName}</h1>
        <p className="mb-6">{queue.description}</p>

        {!submitted ? (
          <form 
            onSubmit={handleSubmit} 
            className="bg-white p-6 rounded-lg shadow-md max-w-lg space-y-4"
          >
            <h2 className="text-xl font-semibold mb-2">Join the Queue</h2>

            <input
              type="text"
              name="name"
              value={userInfo.name}
              onChange={handleChange}
              placeholder="Your Name (optional)"
              className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400"
            />

            <select
              name="purpose"
              value={userInfo.purpose}
              onChange={handleChange}
              className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400"
            >
              <option value="">Select Purpose</option>
              <option value="account">Account / Registration</option>
              <option value="withdraw">Withdraw / Deposit</option>
              <option value="inquiry">Inquiry / Support</option>
              <option value="other">Other</option>
            </select>

            <input
              type="time"
              name="timeSlot"
              value={userInfo.timeSlot}
              onChange={handleChange}
              className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400"
              placeholder="Preferred Time Slot"
            />

            <select
              name="priority"
              value={userInfo.priority}
              onChange={handleChange}
              className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400"
            >
              <option value="least">Least Priority</option>
              <option value="normal">Normal</option>
              <option value="high">High</option>
            </select>

            <div className="flex flex-col space-y-2">
              <label className="font-semibold">Contact Method (optional):</label>
              <div className="flex gap-2">
                <select
                  name="contactMethod"
                  value={userInfo.contactMethod}
                  onChange={handleChange}
                  className="flex-1 px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400"
                >
                  <option value="none">None</option>
                  <option value="email">Email</option>
                  <option value="phone">Phone</option>
                </select>
                {userInfo.contactMethod === "email" && (
                  <input
                    type="email"
                    name="email"
                    value={userInfo.email}
                    onChange={handleChange}
                    placeholder="Your Email"
                    className="flex-1 px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400"
                  />
                )}
                {userInfo.contactMethod === "phone" && (
                  <input
                    type="tel"
                    name="phone"
                    value={userInfo.phone}
                    onChange={handleChange}
                    placeholder="Your Phone Number"
                    className="flex-1 px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400"
                  />
                )}
              </div>
            </div>

            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                name="locationAccess"
                checked={userInfo.locationAccess}
                onChange={handleChange}
              />
              Share my location (optional)
            </label>

            <button
              type="submit"
              className="w-full bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 transition"
            >
              Join Queue
            </button>
          </form>
        ) : (
          <div className="bg-green-500 text-white px-6 py-4 rounded-lg shadow-md max-w-lg">
            ✅ Successfully joined queue! <br />
            <strong>Token:</strong> {userToken} <br />
            <strong>Estimated Wait:</strong> {queue.avgTime || 5} mins
          </div>
        )}

        {/* After join, you can render position, notifications, etc. */}
      </div>
    </div>
  );
}