export default function Navbar() {
  const handleLogout = () => {
    window.location.href = "/login"; // simple redirect
  };

  return (
    <header className="bg-white shadow px-6 py-4 flex justify-between items-center">
      <h1 className="text-xl font-bold">Admin Dashboard</h1>
      <div>
        <button
          onClick={handleLogout}
          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
        >
          Logout
        </button>
      </div>
    </header>
  );
}
