import { BrowserRouter, Routes, Route, Link, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import Home from "./pages/home.jsx";
import Upload from "./pages/upload.jsx";
import Login from "./pages/Login.jsx";

function Sidebar() {
  const navigate = useNavigate();
  const [dark, setDark] = useState(false);

  // Load saved theme
  useEffect(() => {
    const saved = localStorage.getItem("theme");
    if (saved === "dark") {
      document.documentElement.classList.add("dark");
      setDark(true);
    }
  }, []);

  // Toggle dark mode
  const toggleDark = () => {
    if (dark) {
      document.documentElement.classList.remove("dark");
      localStorage.setItem("theme", "light");
    } else {
      document.documentElement.classList.add("dark");
      localStorage.setItem("theme", "dark");
    }
    setDark(!dark);
  };

  // Logout
  const logout = () => {
    localStorage.removeItem("token");
    navigate("/login");
  };

  return (
    <div className="w-64 h-screen bg-white dark:bg-gray-900 border-r dark:border-gray-700 p-5 flex flex-col justify-between">

      {/* Top */}
      <div>
        <h1 className="text-xl font-bold mb-6 text-blue-600 dark:text-white">
          📚 NotesHub
        </h1>
<nav className="flex flex-col gap-2 mt-4">

  <Link
    to="/"
    className="p-2 rounded
    text-gray-800 dark:text-gray-200
    hover:bg-gray-200 dark:hover:bg-gray-800"
  >
    🏠 Home
  </Link>

  <Link
    to="/upload"
    className="p-2 rounded
    text-gray-800 dark:text-gray-200
    hover:bg-gray-200 dark:hover:bg-gray-800"
  >
    📤 Upload
  </Link>

</nav>

          
      
      </div>

      {/* Bottom */}
      <div className="space-y-3">
        <button
          onClick={logout}
          className="w-full bg-red-500 text-white py-1 rounded"
        >
          Logout
        </button>

        <button
          onClick={toggleDark}
          className="w-full bg-gray-800 text-white py-1 rounded"
        >
          {dark ? "☀️ Light" : "🌙 Dark"}
        </button>
      </div>
    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <div className="flex">

        {/* Sidebar */}
        <Sidebar />

        {/* Main Content */}
        <div className="flex-1 min-h-screen bg-gray-50 dark:bg-gray-900 text-black dark:text-white p-6">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/upload" element={<Upload />} />
            <Route path="/login" element={<Login />} />
          </Routes>
        </div>

      </div>
    </BrowserRouter>
  );
}

export default App;