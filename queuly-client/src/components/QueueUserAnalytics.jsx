import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";

export default function QueueUserAnalytics({ queue, users }) {
  if (!queue || !users) return null;

  // Aggregate users per start → end slot
  const slots = {};
  users.forEach(user => {
    const start = user.preferredStart || "Unknown";
    const end = user.preferredEnd || start;
    const key = `${start} → ${end}`;
    slots[key] = (slots[key] || 0) + 1;
  });

  const data = Object.entries(slots).map(([slot, count]) => ({ slot, count }));

  return (
    <div className="bg-white p-4 rounded-xl shadow-md mb-6">
      <h3 className="font-semibold mb-2 text-gray-700">User Preferred Time Slots</h3>
      <ResponsiveContainer width="100%" height={250}>
        <BarChart data={data} margin={{ top: 5, right: 10, bottom: 5, left: 0 }}>
          <XAxis dataKey="slot" tick={{ fontSize: 10 }} />
          <YAxis allowDecimals={false} />
          <Tooltip />
          <Bar dataKey="count" fill="#3b82f6" />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
