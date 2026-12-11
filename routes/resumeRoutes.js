
const express = require("express");
const fs = require("fs");
const path = require("path");

const router = express.Router();

const dataFolder = path.join(__dirname, "../data");
const dataFile = path.join(dataFolder, "resumes.json");

if (!fs.existsSync(dataFolder)) {
  fs.mkdirSync(dataFolder, { recursive: true });
}

if (!fs.existsSync(dataFile)) {
  fs.writeFileSync(dataFile, "[]");
}

function readResumes() {
  return JSON.parse(fs.readFileSync(dataFile, "utf8"));
}

function saveResumes(resumes) {
  fs.writeFileSync(dataFile, JSON.stringify(resumes, null, 2));
}

// Get all resumes
router.get("/", (req, res) => {
  res.json(readResumes());
});

// Save resume
router.post("/", (req, res) => {
  const resumes = readResumes();

  const resume = {
    id: Date.now(),
    ...req.body,
    createdAt: new Date().toISOString()
  };

  resumes.push(resume);
  saveResumes(resumes);

  res.json({ message: "Resume saved successfully", resume });
});

// Delete resume
router.delete("/:id", (req, res) => {
  const resumes = readResumes();
  const updated = resumes.filter(
    resume => String(resume.id) !== req.params.id
  );

  saveResumes(updated);
  res.json({ message: "Resume deleted successfully" });
});

module.exports = router;
