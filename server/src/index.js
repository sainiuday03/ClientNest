import "dotenv/config";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import { connectDB } from "./config/db.js";
import authRoutes from "./routes/auth.js";
import leadRoutes from "./routes/leads.js";

if (!process.env.JWT_SECRET) {
  console.error("JWT_SECRET is missing. Copy .env.example to .env and configure it.");
  process.exit(1);
}

const app = express();
app.use(helmet());
app.use(cors({ origin: process.env.CLIENT_URL || "http://localhost:5173" }));
app.use(express.json({ limit: "1mb" }));
app.use("/api/auth", rateLimit({ windowMs: 15 * 60 * 1000, limit: 40 }), authRoutes);
app.use("/api/leads", leadRoutes);

app.get("/api/health", (_req, res) => res.json({ status: "ok", service: "ClientNest API" }));

app.use((err, _req, res, _next) => {
  console.error(err);
  if (err.name === "ValidationError") return res.status(400).json({ message: "Some information is invalid." });
  if (err.code === 11000) return res.status(409).json({ message: "That record already exists." });
  res.status(500).json({ message: "Something went wrong on the server." });
});

const port = process.env.PORT || 5000;
await connectDB();
app.listen(port, () => console.log(`ClientNest API listening on http://localhost:${port}`));
