const express = require("express");
const router = express.Router();

const {
  getSkillRackStats,
  getGeeksForGeeksStats,
  getCodeChefStats,
  getLeetCodeStats,
} = require("../scraper");

router.get("/skillrack", async (req, res) => {
  const profileurl = req.query.profileurl;
  if (!profileurl)
    return res.status(400).json({ error: "Please send a profile URL" });
  try {
    const result = await getSkillRackStats(profileurl);
    res.json(result);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "A server error has occured" });
  }
});

router.get("/geeksforgeeks", async (req, res) => {
  const username = req.query.username;
  if (!username) return res.status(400).json({ error: "Please send a username" });
  try {
    const result = await getGeeksForGeeksStats(username);
    res.json(result);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "A server error has occured" });
  }
});

router.get("/codechef", async (req, res) => {
  const username = req.query.username;
  if (!username) return res.status(400).json({ error: "Please send a username" });
  try {
    const result = await getCodeChefStats(username);
    res.json(result);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "A server error has occured" });
  }
});

router.get("/leetcode", async (req, res) => {
  const username = req.query.username;
  if (!username) return res.status(400).json({ error: "Please send a username" });
  try {
    const result = await getLeetCodeStats(username);
    res.json(result);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "A server error has occured" });
  }
});

module.exports = router;
