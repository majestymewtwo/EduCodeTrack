const express = require("express");
const router = express.Router();
const { body, validationResult } = require("express-validator");

const User = require("../models/User");
const { authMiddleware, requireRole, requireMentorOwnsStudent } = require("../middleware/auth");

// GET /api/mentors/:id
router.get("/mentors/:id", async (req, res) => {
  try {
    const mentor = await User.findById(req.params.id)
      .select("-passwordHash")
      .populate({
        path: "students",
        select: "name email role studentProfile",
      });

    if (!mentor || mentor.role !== "mentor") return res.status(404).json({ error: "Mentor not found" });

    res.json(mentor);
  } catch (err) {
    console.error("get mentor", err);
    res.status(500).json({ error: "Server error" });
  }
});

// PUT /api/mentors/:id
router.put("/mentors/:id", authMiddleware, requireRole("mentor"), async (req, res) => {
  try {
    if (req.user._id.toString() !== req.params.id.toString())
      return res.status(403).json({ error: "Can only update your own profile" });

    const { name, email } = req.body;
    if (email && email.toLowerCase() !== req.user.email) {
      const existing = await User.findOne({ email: email.toLowerCase() });
      if (existing) return res.status(400).json({ error: "Email already in use" });
    }

    const updated = await User.findByIdAndUpdate(
      req.params.id,
      {
        $set: {
          name: name ?? req.user.name,
          email: email ? email.toLowerCase() : req.user.email,
        },
      },
      { new: true }
    ).select("-passwordHash");

    res.json(updated);
  } catch (err) {
    console.error("update mentor", err);
    res.status(500).json({ error: "Server error" });
  }
});

// POST /api/mentors/:mentorId/students
router.post(
  "/mentors/:mentorId/students",
  authMiddleware,
  requireRole("mentor"),
  [body("name").notEmpty(), body("email").isEmail(), body("password").isLength({ min: 6 })],
  async (req, res) => {
    try {
      if (req.user._id.toString() !== req.params.mentorId.toString())
        return res.status(403).json({ error: "Cannot create students for other mentor" });

      const errors = validationResult(req);
      if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

      const { name, email, password } = req.body;
      const existing = await User.findOne({ email: email.toLowerCase() });
      if (existing) return res.status(400).json({ error: "Email already registered" });

      const bcrypt = require("bcryptjs");
      const salt = await bcrypt.genSalt(10);
      const passwordHash = await bcrypt.hash(password, salt);

      const student = new User({
        name,
        email: email.toLowerCase(),
        passwordHash,
        role: "student",
        studentProfile: {},
      });

      await student.save();

      const mentor = await User.findById(req.params.mentorId);
      mentor.students.push(student._id);
      await mentor.save();

      res.status(201).json({ student: { id: student._id, name: student.name, email: student.email } });
    } catch (err) {
      console.error("mentor create student error", err);
      res.status(500).json({ error: "Server error" });
    }
  }
);

// DELETE /api/mentors/:mentorId/students/:studentId
router.delete(
  "/mentors/:mentorId/students/:studentId",
  authMiddleware,
  requireRole("mentor"),
  requireMentorOwnsStudent,
  async (req, res) => {
    try {
      const mentor = await User.findById(req.params.mentorId);
      mentor.students = mentor.students.filter((s) => s.toString() !== req.params.studentId.toString());
      await mentor.save();
      res.json({ ok: true });
    } catch (err) {
      console.error("remove student", err);
      res.status(500).json({ error: "Server error" });
    }
  }
);

module.exports = router;
