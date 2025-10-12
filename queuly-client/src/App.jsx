import AppRouter from "./router/AppRouter";
import { useState } from "react";


export default function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  

  return (
    <div className="min-h-screen bg-gray-50">
      <AppRouter isLoggedIn={isLoggedIn} setIsLoggedIn={setIsLoggedIn} />
    </div>
  );
}
