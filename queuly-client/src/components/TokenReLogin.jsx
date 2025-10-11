import { useState } from "react";
import axios from "axios";

export default function TokenReLogin({ queueId, onFetch }) {
  const [tag, setTag] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(""); 
    if (!tag) {
      setError("Please enter a tag.");
      return;
    }

    try {
      const { data } = await axios.get(
        `${import.meta.env.VITE_API_URL}/api/queues/${queueId}/users/tag/${tag}`
      );

      if (data.success && data.user) {
        onFetch(data.user);
      } else {
        setError("Invalid tag, please check again.");
      }
    } catch (err) {
      console.error(err);
      setError(
        err.response?.data?.message || "Failed to fetch user. Please try again."
      );
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-white p-6 rounded-lg shadow-md max-w-lg mx-auto my-2 space-y-4"
    >
      <h2 className="text-xl font-semibold mb-2">Already in Queue?</h2>
      <input
        type="text"
        value={tag}
        onChange={(e) => setTag(e.target.value)}
        placeholder="Enter your tag"
        className="w-full border rounded-lg px-4 py-2"
      />
      {error && <p className="text-red-500">{error}</p>}
      <button className="w-full bg-blue-600 text-white py-2 rounded-lg">
        View Status
      </button>
    </form>
  );
}
