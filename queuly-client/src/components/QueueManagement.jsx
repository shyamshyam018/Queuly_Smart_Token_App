import QRCode from "react-qr-code";
import { useNavigate } from "react-router-dom";

export default function QueueManagement({ queues, setQueues }) {
  const navigate = useNavigate();

  const handleEdit = (id) => {
  navigate(`/qr-generator?editId=${id}`);
  };

  const handleDelete = (id) => {
    if (window.confirm("Are you sure you want to delete this queue?")) {
      const updatedQueues = queues.filter(q => q._id !== id);
      setQueues(updatedQueues);
      localStorage.setItem("queues", JSON.stringify(updatedQueues));
    }
  };

  const handleOpenUserDashboard = (queueId) => {
    navigate(`/join/${queueId}`);
  };


  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {queues.map((q) => (
        <div key={q._id} className="bg-white rounded-lg shadow-md p-4 flex flex-col items-center cursor-pointer hover:shadow-lg transition">
          <div onClick={() => handleOpenUserDashboard(q._id)} className="flex flex-col items-center">
            <h3 className="font-bold text-lg mb-2">{q.queueName}</h3>
            <p className="text-sm mb-2">{q.description}</p>
            <QRCode value={q.qrValue} size={150} className="mb-2" />
            <p className="text-xs text-gray-500">{q.qrValue}</p>
          </div>

          <div className="flex gap-2 mt-4">
            <button onClick={() => handleEdit(q._id)} className="px-3 py-1 bg-yellow-400 text-white rounded-lg hover:bg-yellow-500">
              Edit
            </button>
            <button onClick={() => handleDelete(q._id)} className="px-3 py-1 bg-red-600 text-white rounded-lg hover:bg-red-700">
              Delete
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}
