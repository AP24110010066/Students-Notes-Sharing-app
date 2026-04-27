import { useEffect, useState } from "react";
import axios from "axios";

function Home() {
  const [notes, setNotes] = useState([]);
  const [search, setSearch] = useState("");
  const [selectedPdf, setSelectedPdf] = useState(null);

  // 🤖 AI
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");

  // 📥 Fetch notes
  useEffect(() => {
    const token = localStorage.getItem("token");

    axios.get("http://localhost:5000/api/notes", {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    })
      .then(res => setNotes(res.data))
      .catch(err => console.log(err));
  }, []);

  // 🤖 Ask AI
  const askAI = async () => {
    if (!question.trim()) return;

    try {
      const res = await axios.post("http://localhost:5000/api/ai/ask", {
        question,
      });

      setAnswer(res.data.answer);
    } catch (err) {
      alert("AI error ❌");
    }
  };

  const deleteNote = async (noteId, fileUrl) => {
    const token = localStorage.getItem("token");
    const shouldDelete = window.confirm("Delete this note from your account?");

    if (!shouldDelete) return;

    try {
      await axios.delete(`http://localhost:5000/api/notes/${noteId}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setNotes((prev) => prev.filter((note) => note._id !== noteId));
      if (selectedPdf && fileUrl && selectedPdf.includes(fileUrl)) {
        setSelectedPdf(null);
      }
    } catch (err) {
      console.error("Delete failed:", err);
      alert("Failed to delete note");
    }
  };

  const openPreview = async (note) => {
    const token = localStorage.getItem("token");
    if (!note._id) {
      return alert("Preview file not available");
    }

    try {
      const res = await fetch(`http://localhost:5000/api/notes/${note._id}/preview`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!res.ok) {
        throw new Error("Preview failed");
      }

      const blob = await res.blob();
      const previewUrl = URL.createObjectURL(blob);
      if (selectedPdf) {
        URL.revokeObjectURL(selectedPdf);
      }
      setSelectedPdf(previewUrl);
    } catch (err) {
      console.error("Preview failed:", err);
      alert("Preview failed");
    }
  };

  // 🔍 Filter notes
  const filtered = notes.filter(note => {
    const term = search.toLowerCase();
    return (
      note.title?.toLowerCase().includes(term) ||
      note.subject?.toLowerCase().includes(term) ||
      note.topic?.toLowerCase().includes(term)
    );
  });

  // 📄 File URL
  const getFileUrl = (note) => {
    if (!note.fileUrl) return "";
    return note.url || `http://localhost:5000/uploads/${encodeURIComponent(note.fileUrl)}`;
  };

  return (
    <div className="max-w-6xl mx-auto text-black dark:text-white">

      {/* HEADER */}
      <h1 className="text-2xl font-bold mb-4">📚 All Notes</h1>

      {/* SEARCH */}
      <input
        type="text"
        placeholder="Search notes..."
        className="w-full md:w-1/2 p-2 mb-6 border rounded-md bg-white dark:bg-gray-700 text-black dark:text-white"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />

      {/* ASK AI */}
      <div className="mb-6 p-4 bg-white dark:bg-gray-800 rounded-lg shadow">
        <h2 className="text-lg font-semibold mb-2">🤖 Ask AI</h2>

        <input
          type="text"
          placeholder="Ask something like 'Explain DBMS'"
          className="w-full p-2 mb-2 border rounded bg-white dark:bg-gray-700 text-black dark:text-white"
          onChange={(e) => setQuestion(e.target.value)}
        />

        <button
          onClick={askAI}
          className="bg-blue-500 text-white px-4 py-1 rounded"
        >
          Ask 🚀
        </button>

        {answer && (
          <div className="mt-3 p-3 bg-gray-100 dark:bg-gray-700 rounded shadow">
            {answer}
          </div>
        )}
      </div>

      {/* NOTES */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">

        {filtered.length === 0 ? (
          <p>No notes uploaded yet</p>
        ) : (
          filtered.map((note, index) => (
            <div key={index} className="bg-white dark:bg-gray-800 p-5 rounded shadow">

              {/* TITLE */}
              <h2 className="text-lg font-bold text-black dark:text-white">
                {note.title}
              </h2>

              {/* DESCRIPTION */}
              <p className="text-sm text-gray-600 dark:text-gray-300 mt-1">
                {note.subject} • {note.topic}
              </p>

              {/* VIEW PDF */}
              <a
                href={getFileUrl(note)}
                target="_blank"
                rel="noreferrer"
                className="block mt-3 text-blue-600 underline"
              >
                View PDF 📄
              </a>

              <div className="flex gap-2 mt-3">
                <button
                  onClick={() => openPreview(note)}
                  className="flex-1 bg-blue-500 text-white px-4 py-1 rounded"
                >
                  Preview 👁️
                </button>

                <button
                  onClick={() => deleteNote(note._id, note.fileUrl)}
                  className="flex-1 bg-red-500 text-white px-4 py-1 rounded"
                >
                  Delete 🗑️
                </button>
              </div>

            </div>
          ))
        )}
      </div>

      {/* PDF MODAL */}
      {selectedPdf && (
        <div className="fixed inset-0 bg-black/70 flex justify-center items-center">
          <div className="bg-white w-[85%] h-[85%] rounded relative">

            <button
              onClick={() => setSelectedPdf(null)}
              className="absolute top-2 right-2 bg-red-500 text-white px-3 py-1 rounded"
            >
              Close ❌
            </button>

            <iframe
              src={selectedPdf}
              title="PDF Preview"
              className="w-full h-full"
              allowFullScreen
            />
            <div className="absolute bottom-4 left-4 text-sm text-gray-600 dark:text-gray-300 bg-white/80 dark:bg-gray-800/80 p-2 rounded">
              If the document does not load, <a href={selectedPdf} target="_blank" rel="noreferrer" className="text-blue-600 underline">open it in a new tab</a>.
            </div>
          </div>
        </div>
      )}

    </div>
  );
}

export default Home;