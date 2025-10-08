export default function QueueActions({ onLeave, onComplete, onPriorityChange }) {
  return (
    <div className="flex gap-3 mt-4">
      <button onClick={() => onPriorityChange("increase")}
              className="bg-yellow-500 text-white px-4 py-2 rounded">↑ Increase Priority</button>
      <button onClick={() => onPriorityChange("decrease")}
              className="bg-yellow-500 text-white px-4 py-2 rounded">↓ Decrease Priority</button>
      <button onClick={onComplete} className="bg-green-600 text-white px-4 py-2 rounded">Mark Complete</button>
      <button onClick={onLeave} className="bg-red-600 text-white px-4 py-2 rounded">Leave Queue</button>
    </div>
  );
}
