const express = require("express");
const cors = require("cors");
const path = require("path");
const dotenv = require("dotenv");
const connectDB = require("./config/db");

dotenv.config();

const authRoutes = require("./routes/auth");
const lostItemsRoutes = require("./routes/lostItems");
const foundItemsRoutes = require("./routes/foundItems");
const claimRoutes = require("./routes/claims");

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors({ origin: process.env.FRONTEND_URL?.split(",") || true }));
app.use(express.json({ limit: "2mb" }));
app.use(express.urlencoded({ extended: true }));
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

app.get("/", (req, res) => res.json({ message: "Lost & Found backend is running." }));
app.get("/api/health", (req, res) => res.json({ ok: true, message: "API is healthy." }));

app.use("/api/auth", authRoutes);
app.use("/api/lost-items", lostItemsRoutes);
app.use("/api/found-items", foundItemsRoutes);
app.use("/api/claims", claimRoutes);

app.use((req, res) => res.status(404).json({ message: "API route not found." }));
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ message: "Unexpected server error." });
});

async function start() {
  try {
    await connectDB();
    app.listen(PORT, () => console.log(`✅ Server listening on port ${PORT}`));
  } catch (error) {
    console.error("❌ Backend failed to start:", error.message);
    process.exit(1);
  }
}

start();
