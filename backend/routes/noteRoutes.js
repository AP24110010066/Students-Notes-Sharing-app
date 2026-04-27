const router = require("express").Router();
const { uploadNote, getNotes, deleteNote, previewNote, upload } = require("../controllers/noteController");
const authMiddleware = require("../middleware/auth");

// upload note with PDF
router.post("/upload", authMiddleware, upload.single("file"), uploadNote);

// get notes
router.get("/", authMiddleware, getNotes);

// preview note
router.get("/:id/preview", authMiddleware, previewNote);

// delete note
router.delete("/:id", authMiddleware, deleteNote);

module.exports = router;