import React from "react";
import Button from "./Button";

export default function NoteCard({ 
  note, 
  onView, 
  onDelete,
  onViewPDF
}) {
  const truncateText = (text, length = 50) => {
    return text && text.length > length ? text.substring(0, length) + "..." : text;
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", { 
      year: "numeric", 
      month: "short", 
      day: "numeric" 
    });
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg overflow-hidden hover:shadow-xl transition-shadow">
      {/* Header */}
      <div className="p-4 bg-gradient-to-r from-blue-500 to-blue-600 dark:from-blue-700 dark:to-blue-800">
        <h3 className="text-lg font-bold text-white truncate">{note.title || "Untitled"}</h3>
      </div>

      {/* Content */}
      <div className="p-4 space-y-3">
        <div>
          <p className="text-sm text-gray-500 dark:text-gray-400">Subject</p>
          <p className="text-gray-700 dark:text-gray-300 font-medium">{note.subject || "N/A"}</p>
        </div>

        <div>
          <p className="text-sm text-gray-500 dark:text-gray-400">Topic</p>
          <p className="text-gray-700 dark:text-gray-300">{truncateText(note.topic) || "N/A"}</p>
        </div>

        <div>
          <p className="text-sm text-gray-500 dark:text-gray-400">Uploaded</p>
          <p className="text-gray-700 dark:text-gray-300">{formatDate(note.createdAt)}</p>
        </div>
      </div>

      {/* Actions */}
      <div className="p-4 border-t dark:border-gray-700 flex gap-2">
        {onViewPDF && (
          <Button
            variant="primary"
            onClick={() => onViewPDF(note)}
            className="flex-1 text-sm"
          >
            📄 View
          </Button>
        )}
        {onView && (
          <Button
            variant="secondary"
            onClick={() => onView(note)}
            className="flex-1 text-sm"
          >
            📖 Details
          </Button>
        )}
        {onDelete && (
          <Button
            variant="danger"
            onClick={() => onDelete(note)}
            className="flex-1 text-sm"
          >
            🗑️ Delete
          </Button>
        )}
      </div>
    </div>
  );
}
