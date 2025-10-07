import { motion } from "framer-motion";
import { Link } from "react-router-dom";

export default function Landing() {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen text-center bg-gradient-to-br from-blue-100 to-blue-50">
      <motion.h1 
        className="text-5xl font-extrabold text-blue-700 mb-4"
        initial={{ opacity: 0, y: -50 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
      >
        Queuly
      </motion.h1>
      <p className="text-gray-700 text-lg max-w-lg mb-8">
        Say goodbye to physical waiting lines. Manage and join queues virtually with real-time updates.
      </p>

      <div className="flex gap-4">
        <Link to="/login">
          <button className="px-6 py-2 bg-blue-600 text-white font-medium rounded-xl hover:bg-blue-700 transition">
            Login
          </button>
        </Link>
        <Link to="/register">
          <button className="px-6 py-2 bg-white text-blue-600 border border-blue-600 font-medium rounded-xl hover:bg-blue-50 transition">
            Register
          </button>
        </Link>
      </div>
    </div>
  );
}
