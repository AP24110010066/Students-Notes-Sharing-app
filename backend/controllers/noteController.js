const Note = require("../models/Note");
const multer = require("multer");
const mongoose = require("mongoose");

const storage = multer.memoryStorage();
const upload = multer({ storage });

const uploadNote = async (req, res) => {
  try {
    const { title, subject, topic } = req.body;
    const userId = req.user.userId; // from JWT middleware

    if (!title || !subject || !topic) {
      return res.status(400).json({ error: "All fields required" });
    }

    if (!req.file) {
      return res.status(400).json({ error: "File is required" });
    }

    const filename = Date.now() + "-" + req.file.originalname;
    const bucket = new mongoose.mongo.GridFSBucket(mongoose.connection.db, {
      bucketName: "uploads"
    });

    await new Promise((resolve, reject) => {
      const uploadStream = bucket.openUploadStream(filename, {
        contentType: req.file.mimetype,
      });

      uploadStream.on("error", reject);
      uploadStream.on("finish", resolve);
      uploadStream.end(req.file.buffer);
    });

    const note = await Note.create({
      title,
      subject,
      topic,
      fileUrl: filename,
      user: userId,
    });

    res.json(note);
  } catch (err) {
    console.error("Upload Error:", err.message);
    res.status(500).json({ error: "Upload failed" });
  }
};

const getNotes = async (req, res) => {
  try {
    const userId = req.user.userId; // from JWT middleware
    const notes = await Note.find({ user: userId });
    res.json(notes);
  } catch (err) {
    console.error("Get Notes Error:", err.message);
    res.status(500).json({ error: "Failed to fetch notes" });
  }
};

const previewNote = async (req, res) => {
  try {
    const userId = req.user.userId;
    const noteId = req.params.id;

    const note = await Note.findOne({ _id: noteId, user: userId });
    if (!note) {
      return res.status(404).json({ error: "Note not found" });
    }

    const bucket = new mongoose.mongo.GridFSBucket(mongoose.connection.db, {
      bucketName: "uploads"
    });

    let files = await bucket.find({ filename: note.fileUrl }).toArray();
    if (!files || files.length === 0) {
      const suffix = note.fileUrl.includes("-") ? note.fileUrl.split("-").slice(1).join("-") : note.fileUrl;
      files = await bucket.find({ filename: { $regex: `${suffix}$` } }).toArray();
    }

    if (!files || files.length === 0) {
      return res.status(404).json({ error: "File not found" });
    }

    res.set("Content-Type", files[0].contentType || "application/pdf");
    res.set("Content-Disposition", `inline; filename="${files[0].filename}"`);
    bucket.openDownloadStream(files[0]._id).pipe(res);
  } catch (err) {
    console.error("Preview Error:", err.message);
    res.status(500).json({ error: "Preview failed" });
  }
};

const deleteNote = async (req, res) => {
  try {
    const userId = req.user.userId;
    const noteId = req.params.id;

    const note = await Note.findOneAndDelete({ _id: noteId, user: userId });
    if (!note) {
      return res.status(404).json({ error: "Note not found" });
    }

    const bucket = new mongoose.mongo.GridFSBucket(mongoose.connection.db, {
      bucketName: "uploads"
    });

    const files = await bucket.find({ filename: note.fileUrl }).toArray();
    await Promise.all(files.map(file => bucket.delete(file._id)));

    res.json({ message: "Note deleted successfully" });
  } catch (err) {
    console.error("Delete Note Error:", err.message);
    res.status(500).json({ error: "Failed to delete note" });
  }
};

module.exports = {
  uploadNote,
  getNotes,
  deleteNote,
  previewNote,
  upload
};