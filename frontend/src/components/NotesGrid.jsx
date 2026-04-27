import React from "react";
import NoteCard from "./NoteCard";

export default function NotesGrid({ 
  notes, 
  onViewNote, 
  onDeleteNote,
  onViewPDF,
  isLoading = false,
  emptyMessage = "No notes found"
}) {
  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!notes || notes.length === 0) {
    return (
      <div className="flex items-center justify-center h-64 bg-gray-50 dark:bg-gray-800 rounded-xl">
        <div className="text-center">
          <p className="text-gray-500 dark:text-gray-400 text-lg">📚 {emptyMessage}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {notes.map((note) => (
        <NoteCard
          key={note._id || note.id}
          note={note}
          onView={onViewNote}
          onDelete={onDeleteNote}
          onViewPDF={onViewPDF}
        />
      ))}
    </div>
  );
}
