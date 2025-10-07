import { useEffect, useState } from "react";

export default function DashboardStats() {
  const [queues, setQueues] = useState([]);
  const [queueUsers, setQueueUsers] = useState({});

  useEffect(() => {
    const savedQueues = JSON.parse(localStorage.getItem("queues") || "[]");
    setQueues(savedQueues);

    // Load users for all queues
    const usersObj = {};
    savedQueues.forEach(q => {
      usersObj[q.id] = JSON.parse(localStorage.getItem(`queueUsers-${q.id}`) || "[]");
    });
    setQueueUsers(usersObj);
  }, []);

  return (
    <div>
      <h2 className="text-2xl font-semibold mb-6">Current Queues</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {queues.map(q => (
          <div key={q.id} className="bg-white p-4 rounded shadow">
            <h3 className="font-bold mb-2">{q.queueName}</h3>
            <p className="text-sm mb-2">{q.description}</p>

            {/* Diagrammatic Queue */}
            <div className="flex flex-col space-y-1">
              {queueUsers[q.id]?.map((u, i) => (
                <div
                  key={u.token}
                  className={`flex justify-between p-2 rounded ${u.priority === "high" ? "bg-red-200" : u.priority === "normal" ? "bg-yellow-200" : "bg-gray-200"}`}
                >
                  <span>{i + 1}. {u.name || u.token}</span>
                  <span>{new Date(u.joinTime).toLocaleTimeString()}</span>
                  <span>Priority: {u.priority}</span>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
