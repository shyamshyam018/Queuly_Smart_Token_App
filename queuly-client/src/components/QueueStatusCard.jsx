export default function QueueStatusCard({ user }) {
  return (
    <div className="bg-green-500 text-white px-6 py-4 rounded-lg shadow-md max-w-lg">
      ✅ Joined queue successfully! <br />
      <strong>Token:</strong> {user.token}<br />
      <strong>Tag:</strong> {user.tag}<br />
      <strong>Priority:</strong> {user.priority}<br />
      <strong>Preferred Slot:</strong> {user.preferredStart} - {user.preferredEnd}
    </div>
  );
}
