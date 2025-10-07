export default function QueueCard({ queue }) {
  return (
    <div className="bg-white shadow-md rounded-xl p-6">
      <h3 className="text-xl font-bold mb-2">{queue.name}</h3>
      <p>Total Users: {queue.total}</p>
      <p>In Progress: {queue.inProgress}</p>
      <p>Started At: {queue.timestamp}</p>
      <button className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition">
        View Details
      </button>
    </div>
  );
}
