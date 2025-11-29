const express = require("express");
const router = express.Router();

const User = require("../models/User");
const { authMiddleware } = require("../middleware/auth");
const { body, validationResult } = require("express-validator");

// GET /api/students/:id
router.get("/students/:id", authMiddleware, async (req, res) => {
  try {
    const student = await User.findById(req.params.id).select("-passwordHash");
    if (!student || student.role !== "student") return res.status(404).json({ error: "Student not found" });

    const requester = req.user;
    let allowedFull = false;
    if (requester._id.toString() === student._id.toString()) allowedFull = true;
    if (
      requester.role === "mentor" &&
      requester.students.some((s) => s.toString() === student._id.toString())
    )
      allowedFull = true;

    if (allowedFull) {
      return res.json(student);
    } else {
      const limited = {
        id: student._id,
        name: student.name,
        role: student.role,
        studentProfile: {
          college: student.studentProfile?.college,
          branch: student.studentProfile?.branch,
          year: student.studentProfile?.year,
          placed: student.studentProfile?.placed,
        },
      };
      return res.json(limited);
    }
  } catch (err) {
    console.error("get student", err);
    res.status(500).json({ error: "Server error" });
  }
});

// PUT /api/students/:id
router.put("/students/:id", authMiddleware, async (req, res) => {
  try {
    const student = await User.findById(req.params.id);
    if (!student || student.role !== "student") return res.status(404).json({ error: "Student not found" });

    const requester = req.user;
    const isOwner = requester._id.toString() === student._id.toString();
    const isMentorOf =
      requester.role === "mentor" &&
      requester.students.some((s) => s.toString() === student._id.toString());

    if (!isOwner && !isMentorOf) return res.status(403).json({ error: "Forbidden" });

    const updates = req.body.studentProfile ?? {};
    if (req.body.name && (isOwner || isMentorOf)) {
      student.name = req.body.name;
    }
    if (req.body.email && (isOwner || isMentorOf)) {
      const existing = await User.findOne({ email: req.body.email.toLowerCase() });
      if (existing && existing._id.toString() !== student._id.toString()) {
        return res.status(400).json({ error: "Email already in use" });
      }
      student.email = req.body.email.toLowerCase();
    }

    student.studentProfile = { ...(student.studentProfile || {}), ...updates };

    await student.save();
    const out = await User.findById(student._id).select("-passwordHash");
    res.json(out);
  } catch (err) {
    console.error("update student", err);
    res.status(500).json({ error: "Server error" });
  }
});

// POST /api/students/:id/platforms
// Save platform usernames / skillrack URL into student profile
router.post(
  "/students/:id/platforms",
  authMiddleware,
  [
    body("leetcode").optional().isString(),
    body("codechef").optional().isString(),
    body("geeksforgeeks").optional().isString(),
    body("skillrack").optional().isURL(),
  ],
  async (req, res) => {
    try {
      const student = await User.findById(req.params.id);
      if (!student || student.role !== "student") return res.status(404).json({ error: "Student not found" });

      const requester = req.user;
      const isOwner = requester._id.toString() === student._id.toString();
      const isMentorOf =
        requester.role === "mentor" &&
        requester.students.some((s) => s.toString() === student._id.toString());

      if (!isOwner && !isMentorOf) return res.status(403).json({ error: "Forbidden" });

      const errors = validationResult(req);
      if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

      const { leetcode, codechef, geeksforgeeks, skillrack } = req.body;

      student.studentProfile = student.studentProfile || {};
      student.studentProfile.platforms = {
        ...(student.studentProfile.platforms || {}),
        ...(leetcode ? { leetcode } : {}),
        ...(codechef ? { codechef } : {}),
        ...(geeksforgeeks ? { geeksforgeeks } : {}),
        ...(skillrack ? { skillrack } : {}),
      };

      await student.save();
      const out = await User.findById(student._id).select("-passwordHash");
      res.json(out);
    } catch (err) {
      console.error("save platforms", err);
      res.status(500).json({ error: "Server error" });
    }
  }
);

module.exports = router;

