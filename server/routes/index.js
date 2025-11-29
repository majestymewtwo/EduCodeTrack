const express = require("express");
const router = express.Router();

// health check
router.get("/", async (req, res) => {
  res.send("This works fine");
});

// route groups
router.use(require("./scrapers"));
router.use(require("./analyze"));
router.use(require("./auth"));
router.use(require("./mentors"));
router.use(require("./students"));

module.exports = router;
