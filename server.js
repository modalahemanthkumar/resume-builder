require("dotenv").config();
const express = require("express");
const path = require("path");
const aiRoutes = require("./routes/aiRoutes");
const resumeRoutes = require("./routes/resumeRoutes");

const app = express();
app.use(express.json({ limit: "1mb" }));
app.use(express.static(path.join(__dirname, "public")));

app.get("/api/health", (_req, res) => {
  res.json({ success: true, message: "ResumeAI backend is running." });
});

app.use("/api/ai", aiRoutes);
app.use("/api/resumes", resumeRoutes);

app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(500).json({ success: false, message: "Unexpected server error." });
});

const port = Number(process.env.PORT) || 5000;
app.listen(port, () => console.log(`ResumeAI: http://localhost:${port}`));