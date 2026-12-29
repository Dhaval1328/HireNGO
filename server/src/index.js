import "dotenv/config";
import express from "express";
import cors from "cors";
import { connectDB } from "./config/db.js";
import apiRoutes from "./routes/api.js";
import jobRoutes from "./routes/jobs.js";
import internshipRoutes from "./routes/internships.js";
import fellowshipRoutes from "./routes/fellowships.js";
import ngoRoutes from "./routes/ngos.js";
import faqRoutes from "./routes/faqs.js";
import contactRoutes from "./routes/contact.js";

const app = express();
const PORT = process.env.PORT || 5000;
const CLIENT_URL = process.env.CLIENT_URL || "http://localhost:5173";

app.use(
  cors({
    origin: CLIENT_URL,
    credentials: true,
  }),
);
app.use(express.json());

app.get("/", (_req, res) => {
  res.json({
    name: "HireNGO API",
    status: "running",
    endpoints: [
      "/api/health",
      "/api/metrics",
      "/api/jobs",
      "/api/internships",
      "/api/fellowships",
      "/api/ngos",
      "/api/faqs",
      "/api/contact",
      "/api/opportunities",
      "/api/newsletter",
    ],
  });
});

app.use("/api/jobs", jobRoutes);
app.use("/api/internships", internshipRoutes);
app.use("/api/fellowships", fellowshipRoutes);
app.use("/api/ngos", ngoRoutes);
app.use("/api/faqs", faqRoutes);
app.use("/api/contact", contactRoutes);
app.use("/api", apiRoutes);

// Global error handler...

app.use((err, _req, res, _next) => {
  console.error("[API Error]", err);
  res.status(err.status || 500).json({
    message: err.message || "Internal server error",
  });
});

async function startServer() {
  await connectDB();
  app.listen(PORT, () => {
    console.log(`HireNGO API listening on http://localhost:${PORT}`);
  });
}



startServer();
