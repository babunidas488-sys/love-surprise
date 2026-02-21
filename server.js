const express = require("express");
const path = require("path");
const fs = require("fs");
const multer = require("multer");

const app = express();

/* ================= CONFIG ================= */
require("dotenv").config();
const PASSWORD = process.env.PASSWORD || "puja123";
const DATA_FILE = path.join(__dirname, "data.json");
const UPLOAD_DIR = path.join(__dirname, "public/uploads");

/* ================= SAFETY SETUP ================= */
if (!fs.existsSync(UPLOAD_DIR)) fs.mkdirSync(UPLOAD_DIR, { recursive: true });

if (!fs.existsSync(DATA_FILE)) {
  fs.writeFileSync(DATA_FILE, JSON.stringify({
    forgiven: false,
    forgiven_at: null,
    forgiven_count: 0,
    secret_page_visited: false,
    secret_page_visited_at: null,
    visit_count: 0,
    last_visited: null,
  }, null, 2));
}

/* ================= MIDDLEWARE ================= */
app.use(express.json());

// Track home page visits
app.use((req, res, next) => {
  if (req.method === "GET" && (req.path === "/" || req.path === "/index.html")) {
    const data = readData();
    data.visit_count = (data.visit_count || 0) + 1;
    data.last_visited = new Date().toISOString();
    writeData(data);
  }
  next();
});

app.use(express.static(path.join(__dirname, "public")));

/* ================= FILE UPLOAD ================= */
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, UPLOAD_DIR),
  filename: (req, file, cb) => {
    const safeName = Date.now() + "-" + file.originalname.replace(/\s+/g, "_");
    cb(null, safeName);
  },
});
const upload = multer({ storage, limits: { fileSize: 5 * 1024 * 1024 } });

/* ================= HELPERS ================= */
function readData() {
  try { return JSON.parse(fs.readFileSync(DATA_FILE)); }
  catch { return { forgiven: false, forgiven_count: 0, visit_count: 0 }; }
}
function writeData(data) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
}

/* ================= ROUTES ================= */

// ❤️ Forgive
app.post("/forgive", (req, res) => {
  const data = readData();
  data.forgiven = true;
  data.forgiven_at = new Date().toISOString();
  data.forgiven_count = (data.forgiven_count || 0) + 1;
  writeData(data);
  console.log("💖 Puja forgave you at", data.forgiven_at);
  res.json({ success: true });
});

// 🔍 Status
app.get("/status", (req, res) => res.json(readData()));

// 🔐 Password verify
app.post("/verify-password", (req, res) => {
  const { password } = req.body || {};
  res.json({ success: password === PASSWORD });
});

// 💌 Secret page visited
app.post("/visited-secret", (req, res) => {
  const data = readData();
  data.secret_page_visited = true;
  data.secret_page_visited_at = new Date().toISOString();
  writeData(data);
  console.log("💌 Puja visited the secret page!");
  res.json({ success: true });
});

// 📸 Photo upload
app.post("/upload-photo", upload.single("photo"), (req, res) => {
  if (!req.file) return res.status(400).json({ success: false });
  res.json({ success: true, file: "/uploads/" + req.file.filename });
});

// ❤️ Health
app.get("/health", (req, res) => res.send("Love server running ❤️"));

/* ================= START ================= */
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`🔥 Love server running on port ${PORT}`));
