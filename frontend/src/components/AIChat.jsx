import React, { useState } from "react";
import Button from "./Button";

export default function AIChat({ 
  onAsk, 
  isLoading = false,
  answer = ""
}) {
  const [question, setQuestion] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (question.trim()) {
      await onAsk(question);
      setQuestion("");
    }
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
      <h3 className="text-lg font-bold text-gray-800 dark:text-white mb-4">
        🤖 Ask AI
      </h3>

      {/* Question Input */}
      <form onSubmit={handleSubmit} className="space-y-4">
        <textarea
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          placeholder="Ask a question about your notes..."
          disabled={isLoading}
          className="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 dark:focus:ring-blue-400 resize-none"
          rows="3"
        />

        <Button
          type="submit"
          variant="primary"
          disabled={isLoading || !question.trim()}
          className="w-full"
        >
          {isLoading ? "⏳ Thinking..." : "✨ Ask"}
        </Button>
      </form>

      {/* Answer Display */}
      {answer && (
        <div className="mt-6 p-4 bg-blue-50 dark:bg-blue-900 dark:bg-opacity-30 rounded-lg border border-blue-200 dark:border-blue-700">
          <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">AI Response:</p>
          <p className="text-gray-800 dark:text-white leading-relaxed">
            {answer}
          </p>
        </div>
      )}
    </div>
  );
}
