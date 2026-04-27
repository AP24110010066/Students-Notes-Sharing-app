import React, { useState } from "react";
import Button from "./Button";

export default function FileUpload({ 
  onFileSelect, 
  accept = ".pdf",
  maxSize = 10 * 1024 * 1024 // 10MB default
}) {
  const [fileName, setFileName] = useState("");
  const [error, setError] = useState("");

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    setError("");

    if (file) {
      if (file.size > maxSize) {
        setError(`File size exceeds ${maxSize / (1024 * 1024)}MB limit`);
        return;
      }

      setFileName(file.name);
      onFileSelect(file);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();

    const file = e.dataTransfer.files[0];
    setError("");

    if (file) {
      if (!file.type.includes("pdf") && accept === ".pdf") {
        setError("Please upload a PDF file");
        return;
      }

      if (file.size > maxSize) {
        setError(`File size exceeds ${maxSize / (1024 * 1024)}MB limit`);
        return;
      }

      setFileName(file.name);
      onFileSelect(file);
    }
  };

  return (
    <div>
      <div
        onDrop={handleDrop}
        onDragOver={(e) => {
          e.preventDefault();
          e.stopPropagation();
        }}
        className="border-2 border-dashed border-blue-400 dark:border-blue-600 rounded-xl p-6 text-center bg-blue-50 dark:bg-blue-900 dark:bg-opacity-20 cursor-pointer hover:border-blue-500 transition-colors"
      >
        <p className="text-gray-600 dark:text-gray-300 text-sm mb-3">
          📁 Drag and drop your file here or click to browse
        </p>

        <input
          type="file"
          accept={accept}
          onChange={handleFileChange}
          className="hidden"
          id="file-input"
        />

        <label htmlFor="file-input">
          <Button
            as="span"
            variant="primary"
            className="cursor-pointer inline-block"
          >
            Choose File
          </Button>
        </label>

        {fileName && (
          <p className="mt-3 text-green-600 dark:text-green-400 font-medium">
            ✓ {fileName} selected
          </p>
        )}
      </div>

      {error && (
        <p className="mt-2 text-red-600 dark:text-red-400 text-sm">
          ❌ {error}
        </p>
      )}
    </div>
  );
}
