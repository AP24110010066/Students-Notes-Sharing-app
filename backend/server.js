const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const multer = require("multer");
const Upload = require("./models/Upload");

const app = express();

// ================== MIDDLEWARE ==================
app.use(cors());
app.use(express.json());

// ================== TEMP STORAGE ==================
const filesData = []; // acts like mini database

// ================== ROUTES ==================
app.use("/api/auth", require("./routes/authRoutes"));
app.use("/api/notes", require("./routes/noteRoutes"));
app.use("/api/ai", require("./routes/aiRoutes"));

// ================== MONGODB ==================
mongoose.connect("mongodb://127.0.0.1:27017/notesapp")
  .then(() => console.log("MongoDB Connected"))
  .catch(err => console.log(err));

// ================== MULTER CONFIG ==================
const storage = multer.memoryStorage();
const upload = multer({ storage });

app.post('/upload', upload.single('file'), async (req, res) => {
  try {
    const { title, subject, topic } = req.body;

    if (!req.file) {
      return res.status(400).json({ error: "No file uploaded" });
    }

    if (!title || !subject || !topic) {
      return res.status(400).json({ error: "Title, subject, and topic are required" });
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

    await Upload.create({
      title,
      subject,
      topic,
      fileUrl: filename,
      originalName: req.file.originalname,
      mimeType: req.file.mimetype,
      size: req.file.size,
    });

    res.json({ message: "Uploaded successfully" });
  } catch (err) {
    console.error("Upload Error:", err.message);
    res.status(500).json({ error: "Upload failed" });
  }
});

app.get("/uploads/:filename", async (req, res) => {
  try {
    const bucket = new mongoose.mongo.GridFSBucket(mongoose.connection.db, {
      bucketName: "uploads"
    });

    const files = await bucket.find({ filename: req.params.filename }).toArray();
    if (!files || files.length === 0) {
      return res.status(404).json({ error: "File not found" });
    }

    res.set("Content-Type", files[0].contentType || "application/octet-stream");
    res.set("Content-Disposition", `inline; filename="${files[0].filename}"`);
    bucket.openDownloadStreamByName(req.params.filename).pipe(res);
  } catch (err) {
    console.error("Download Error:", err.message);
    res.status(500).json({ error: "Download failed" });
  }
});
// ================== GET FILES ==================
app.get("/files", (req, res) => {
  try {
    res.json(filesData);
  } catch (err) {
    res.status(500).json({ error: "Cannot fetch files" });
  }
});
app.get('/notes', async (req, res) => {
  try {
    const notes = await Upload.find().sort({ createdAt: -1 });
    res.json(notes);
  } catch (err) {
    console.error("Notes Error:", err.message);
    res.status(500).json({ error: "Failed to load notes" });
  }
});


// ================== START SERVER ==================
app.listen(5000, () => console.log("Server running on port 5000"));