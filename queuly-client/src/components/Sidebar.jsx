export default function Sidebar({ activeTab, setActiveTab }) {
  const menuItems = [
    { name: "Dashboard", key: "dashboard" },
    { name: "QR Generator", key: "qr-generator" },
    { name: "Queue Management", key: "queue-management" },
    { name: "Settings", key: "settings" },
    { name: "Logout", key: "logout" },
  ];

  return (
    <aside className="w-64 bg-white shadow-lg flex flex-col">
      <div className="text-2xl font-bold p-6 text-blue-600">Queuly Admin</div>
      <nav className="flex-1">
        {menuItems.map(item => (
          <button
            key={item.key}
            onClick={() => setActiveTab(item.key)}
            className={`w-full text-left px-6 py-3 hover:bg-blue-100 transition ${
              activeTab === item.key ? "bg-blue-100 font-semibold" : ""
            }`}
          >
            {item.name}
          </button>
        ))}
      </nav>
    </aside>
  );
}
