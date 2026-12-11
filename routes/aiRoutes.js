const express = require("express");
const router = express.Router();

const allowedTypes = ["summary", "experience", "skills"];

router.post("/generate", async (req, res) => {
  try {
    const { type, details } = req.body || {};
    if (!allowedTypes.includes(type)) {
      return res.status(400).json({ success: false, message: "Choose a valid AI action." });
    }
    if (!details || typeof details !== "object" || Array.isArray(details) ||
        JSON.stringify(details).length > 10000) {
      return res.status(400).json({ success: false, message: "Please provide valid resume details." });
    }
    if (!process.env.GEMINI_API_KEY) {
      return res.status(503).json({ success: false, message: "Add GEMINI_API_KEY to your .env file." });
    }

    const instructions = {
      summary: "Write a concise, professional resume summary (3-4 sentences) using only the supplied facts.",
      experience: "Rewrite the supplied project or experience description as clear resume bullet points using action verbs. Do not invent metrics, tools, duties, or achievements.",
      skills: "Suggest a short list of relevant skills the candidate could consider based on the supplied information. Clearly label them as suggestions to verify, not confirmed skills."
    };

    const prompt = `${instructions[type]}\nUse truthful, specific language. Do not invent qualifications or experience.\nCandidate details:\n${JSON.stringify(details)}`;
    const model = process.env.GEMINI_MODEL || "gemini-2.5-flash";
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-goog-api-key": process.env.GEMINI_API_KEY },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: { temperature: 0.4, maxOutputTokens: 700 }
        })
      }
    );

    const data = await response.json();
    if (!response.ok) {
      console.error("Gemini API response:", data);
      return res.status(502).json({ success: false, message: "The AI provider request failed. Check your API key and model." });
    }
    const result = data.candidates?.[0]?.content?.parts?.map(p => p.text || "").join("").trim();
    if (!result) return res.status(502).json({ success: false, message: "The AI provider returned no text." });
    res.json({ success: true, result });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: "AI generation failed." });
  }
});

module.exports = router;