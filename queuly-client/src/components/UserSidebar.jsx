import { useState } from "react";
import { BellIcon, Cog6ToothIcon, QueueListIcon } from "@heroicons/react/24/outline";

export default function UserSidebar({ notifications = [] }) {
  const [showNotifications, setShowNotifications] = useState(false);

  return (
    <div className="w-20 bg-gray-800 min-h-screen flex flex-col items-center py-6 text-white">
      <button
        onClick={() => setShowNotifications(!showNotifications)}
        className="mb-6 relative"
      >
        <BellIcon className="w-8 h-8" />
        {notifications.length > 0 && (
          <span className="absolute top-0 right-0 w-3 h-3 bg-red-500 rounded-full animate-ping"></span>
        )}
      </button>

      <button className="mb-6">
        <QueueListIcon className="w-8 h-8" />
      </button>

      <button>
        <Cog6ToothIcon className="w-8 h-8" />
      </button>

      {showNotifications && (
        <div className="absolute top-20 bg-white text-black shadow-lg p-4 rounded-lg w-64">
          <h3 className="font-semibold mb-2">Notifications</h3>
          {notifications.length === 0 ? (
            <p>No notifications</p>
          ) : (
            notifications.map((n, i) => (
              <p key={i} className="text-sm mb-1">✅ {n}</p>
            ))
          )}
        </div>
      )}
    </div>
  );
}
