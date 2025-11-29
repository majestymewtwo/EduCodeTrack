const express = require("express");
const { body, validationResult } = require("express-validator");
const router = express.Router();

const { analyzeCodingPlatformData } = require("../chatbot");
const { getCachedAnalysis } = require("../utils/analysisCache");

router.post("/analyze", [body("userData").notEmpty()], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
  const { userData } = req.body;
  try {
    // Use cache util which will return cached data if within TTL or call analyze function
    const insights = await getCachedAnalysis(userData, analyzeCodingPlatformData);
    res.json({ insights });
  } catch (err) {
    console.error("analyze error", err);
    res.status(500).json({ error: "An unknown error has occured" });
  }
});

module.exports = router;
