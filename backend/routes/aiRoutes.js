const router = require("express").Router();
const mongoose = require("mongoose");
const pdf = require("pdf-parse");

const getFileBuffer = async (fileName) => {
  const bucket = new mongoose.mongo.GridFSBucket(mongoose.connection.db, {
    bucketName: "uploads"
  });

  const files = await bucket.find({ filename: fileName }).toArray();
  if (!files || files.length === 0) {
    throw new Error("File not found");
  }

  return new Promise((resolve, reject) => {
    const chunks = [];
    const downloadStream = bucket.openDownloadStreamByName(fileName);

    downloadStream.on("data", chunk => chunks.push(chunk));
    downloadStream.on("error", reject);
    downloadStream.on("end", () => resolve(Buffer.concat(chunks)));
  });
};

// 👉 Toggle this
const USE_REAL_AI = false; // ❌ false = no API needed

// ==============================
// 🤖 OPTIONAL OPENAI SETUP
// ==============================
let openai;

if (USE_REAL_AI) {
  const OpenAI = require("openai");

  openai = new OpenAI({
    apiKey: "YOUR_OPENAI_API_KEY",
  });
}


// ==============================
// 🤖 1. ASK AI
// ==============================
router.post("/ask", async (req, res) => {
  const { question } = req.body;

  try {
    // 🔹 DEMO MODE (NO COST)
    if (!USE_REAL_AI) {
      if (question.toLowerCase().includes("dbms")) {
        return res.json({
          answer: "DBMS (Database Management System) is software used to store, manage, and retrieve data efficiently."
        });
      }

      if (question.toLowerCase().includes("hackathon")) {
        return res.json({
          answer: "A hackathon is an event where developers collaborate to build projects within a limited time."
        });
      }

      return res.json({
        answer: "Demo AI response: " + question
      });
    }

    // 🔹 REAL AI
    const response = await openai.chat.completions.create({
      model: "gpt-4.1-mini",
      messages: [{ role: "user", content: question }],
    });

    res.json({
      answer: response.choices[0].message.content,
    });

  } catch (err) {
    console.error("AI ERROR:", err.message);
    res.status(500).json({ error: "AI error" });
  }
});


// ==============================
// 📄 2. PDF SUMMARY
// ==============================
router.post("/summarize", async (req, res) => {
  try {
    const { file } = req.body;
    const dataBuffer = await getFileBuffer(file);
    const data = await pdf(dataBuffer);

    // 🔹 DEMO MODE
    if (!USE_REAL_AI) {
      return res.json({
        summary: "Demo summary:\n" + data.text.slice(0, 300)
      });
    }

    // 🔹 REAL AI
    const summary = await openai.chat.completions.create({
      model: "gpt-4.1-mini",
      messages: [
        {
          role: "user",
          content:
            "Summarize this content in points:\n" +
            data.text.slice(0, 2000),
        },
      ],
    });

    res.json({
      summary: summary.choices[0].message.content,
    });

  } catch (err) {
    console.error("SUMMARY ERROR:", err.message);
    res.status(500).json({ error: "Summary failed" });
  }
});


// ==============================
// 💬 3. CHAT WITH NOTES
// ==============================
router.post("/chat-note", async (req, res) => {
  try {
    const { question, file } = req.body;
    const dataBuffer = await getFileBuffer(file);
    const data = await pdf(dataBuffer);

    // 🔹 DEMO MODE
    if (!USE_REAL_AI) {
      return res.json({
        answer: "Demo answer from notes: " + question
      });
    }

    // 🔹 REAL AI
    const response = await openai.chat.completions.create({
      model: "gpt-4.1-mini",
      messages: [
        {
          role: "system",
          content:
            "Answer only using this note:\n" +
            data.text.slice(0, 2000),
        },
        {
          role: "user",
          content: question,
        },
      ],
    });

    res.json({
      answer: response.choices[0].message.content,
    });

  } catch (err) {
    console.error("CHAT ERROR:", err.message);
    res.status(500).json({ error: "Chat failed" });
  }
});


module.exports = router;