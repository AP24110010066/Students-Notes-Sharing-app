import { useState } from "react";
import axios from "axios";

export default function Login() {
  const [isSignup, setIsSignup] = useState(false);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleSubmit = async () => {
    try {
      if (isSignup) {
        await axios.post("http://localhost:5000/api/auth/signup", {
          name,
          email,
          password,
        });

        alert("Signup successful ✅");
        setIsSignup(false);

      } else {
        const res = await axios.post("http://localhost:5000/api/auth/login", {
          email,
          password,
        });

        localStorage.setItem("token", res.data.token);

        alert("Login successful ✅");
        window.location.href = "/";
      }

    } catch (err) {
      console.error("FULL ERROR:", err);

      alert(
        err.response?.data?.error ||
        err.response?.data?.details ||
        "Something went wrong ❌"
      );
    }
  };

  return (
    <div className="flex justify-center items-center h-screen bg-gray-100 dark:bg-gray-900">

      <div className="bg-white dark:bg-gray-800 p-6 rounded shadow w-80 text-gray-800 dark:text-white">

        <h2 className="text-xl font-bold mb-4 text-center">
          {isSignup ? "Signup 📝" : "Login 🔐"}
        </h2>

        {/* NAME */}
        {isSignup && (
          <input
            type="text"
            placeholder="Name"
            className="w-full p-2 mb-3 rounded border 
                       bg-white text-black 
                       dark:bg-gray-700 dark:text-white 
                       placeholder-gray-500 dark:placeholder-gray-400"
            onChange={(e) => setName(e.target.value)}
          />
        )}

        {/* EMAIL */}
        <input
          type="email"
          placeholder="Email"
          className="w-full p-2 mb-3 rounded border 
                     bg-white text-black 
                     dark:bg-gray-700 dark:text-white 
                     placeholder-gray-500 dark:placeholder-gray-400"
          onChange={(e) => setEmail(e.target.value)}
        />

        {/* PASSWORD */}
        <input
          type="password"
          placeholder="Password"
          className="w-full p-2 mb-3 rounded border 
                     bg-white text-black 
                     dark:bg-gray-700 dark:text-white 
                     placeholder-gray-500 dark:placeholder-gray-400"
          onChange={(e) => setPassword(e.target.value)}
        />

        {/* BUTTON */}
        <button
          onClick={handleSubmit}
          className="bg-green-500 hover:bg-green-600 text-white w-full py-2 rounded"
        >
          {isSignup ? "Signup 🚀" : "Login 🚀"}
        </button>

        {/* TOGGLE */}
        <p className="text-center mt-4 text-sm">
          {isSignup ? "Already have an account?" : "Don't have an account?"}

          <button
            onClick={() => setIsSignup(!isSignup)}
            className="text-blue-500 ml-1"
          >
            {isSignup ? "Login" : "Signup"}
          </button>
        </p>

      </div>
    </div>
  );
}