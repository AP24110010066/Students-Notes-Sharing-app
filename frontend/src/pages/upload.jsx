import { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

function Upload() {
  const navigate = useNavigate();

  const [file, setFile] = useState(null);
  const [data, setData] = useState({
    title: "",
    subject: "",
    topic: ""
  });

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) navigate("/login");
  }, [navigate]);

  const submit = async () => {
    const formData = new FormData();
    formData.append("file", file);
    formData.append("title", data.title);
    formData.append("subject", data.subject);
    formData.append("topic", data.topic);

    const token = localStorage.getItem("token");

    axios.post('http://localhost:5000/api/notes/upload', formData, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    })
      .then(() => {
        alert("PDF Uploaded 🎉");
        navigate("/");
      })
      .catch((error) => {
        console.error("Error uploading PDF:", error);
        alert("Error uploading PDF");
      });
  };

  return (
    <div className="flex justify-center items-center h-[80vh] bg-gray-100 dark:bg-gray-900">
      
      {/* CARD */}
      <div className="bg-white dark:bg-gray-800 p-8 rounded-xl shadow w-96 text-gray-800 dark:text-white">
        
        <h1 className="text-xl font-bold mb-4 text-center">Upload PDF 📄</h1>

        {/* FILE INPUT */}
        <input 
          type="file" 
          accept="application/pdf"
          onChange={(e) => setFile(e.target.files[0])}
          className="mb-3 text-gray-700 dark:text-gray-300"
        />

        {/* TITLE */}
        <input 
          placeholder="Title"
          className="w-full p-2 mb-2 rounded border 
                     bg-white text-black 
                     dark:bg-gray-700 dark:text-white 
                     placeholder-gray-500 dark:placeholder-gray-400"
          onChange={e => setData({...data, title:e.target.value})} 
        />

        {/* SUBJECT */}
        <input 
          placeholder="Subject"
          className="w-full p-2 mb-2 rounded border 
                     bg-white text-black 
                     dark:bg-gray-700 dark:text-white 
                     placeholder-gray-500 dark:placeholder-gray-400"
          onChange={e => setData({...data, subject:e.target.value})} 
        />

        {/* TOPIC */}
        <input 
          placeholder="Topic"
          className="w-full p-2 mb-3 rounded border 
                     bg-white text-black 
                     dark:bg-gray-700 dark:text-white 
                     placeholder-gray-500 dark:placeholder-gray-400"
          onChange={e => setData({...data, topic:e.target.value})} 
        />

        {/* BUTTON */}
        <button 
          onClick={submit}
          className="w-full bg-blue-600 hover:bg-blue-700 transition p-2 rounded text-white font-semibold"
        >
          Upload 🚀
        </button>

      </div>
    </div>
  );
}

export default Upload;