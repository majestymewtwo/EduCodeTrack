const express = require("express");
const router = express.Router();
const bcrypt = require("bcryptjs");
const { body, validationResult } = require("express-validator");

const User = require("../models/User");
const { signToken, authMiddleware } = require("../middleware/auth");

router.post(
  "/auth/register",
  [
    body("name").notEmpty(),
    body("email").isEmail(),
    body("password").isLength({ min: 6 }),
    body("role").isIn(["mentor", "student"]),
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

      const { name, email, password, role, mentorId } = req.body;
      const existing = await User.findOne({ email: email.toLowerCase() });
      if (existing) return res.status(400).json({ error: "Email already registered" });

      const salt = await bcrypt.genSalt(10);
      const passwordHash = await bcrypt.hash(password, salt);

      const newUser = new User({
        name,
        email: email.toLowerCase(),
        passwordHash,
        role,
      });

      if (role === "student") {
        newUser.studentProfile = {};
      }

      const saved = await newUser.save();

      if (role === "student" && mentorId) {
        const mentor = await User.findById(mentorId);
        if (mentor && mentor.role === "mentor") {
          mentor.students.push(saved._id);
          await mentor.save();
        }
      }

      const token = signToken({ id: saved._id });
      res.status(201).json({
        user: {
          id: saved._id,
          name: saved.name,
          email: saved.email,
          role: saved.role,
        },
        token,
      });
    } catch (err) {
      console.error("register error:", err);
      res.status(500).json({ error: "Server error" });
    }
  }
);

router.post("/auth/login", [body("email").isEmail(), body("password").exists()], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

    const { email, password } = req.body;
    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) return res.status(400).json({ error: "Invalid credentials" });

    const valid = await bcrypt.compare(password, user.passwordHash);
    if (!valid) return res.status(400).json({ error: "Invalid credentials" });

    const token = signToken({ id: user._id });
    res.json({
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
      token,
    });
  } catch (err) {
    console.error("login error:", err);
    res.status(500).json({ error: "Server error" });
  }
});

router.get("/auth/me", authMiddleware, async (req, res) => {
  const user = req.user.toObject();
  delete user.passwordHash;
  res.json(user);
});

module.exports = router;
