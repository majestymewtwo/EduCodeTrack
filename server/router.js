const express = require("express");
const router = express.Router();
const bcrypt = require("bcryptjs");
const { body, validationResult } = require("express-validator");

const User = require("./models/User");
const {
  signToken,
  authMiddleware,
  requireRole,
  requireMentorOwnsStudent,
} = require("./middleware/auth");
const { analyzeCodingPlatformData } = require("./chatbot");

const {
  getSkillRackStats,
  getGeeksForGeeksStats,
  getCodeChefStats,
  getLeetCodeStats,
} = require("./scraper");

// ---------- Health check root ----------
router.get("/", async (req, res) => {
  res.send("This works fine");
});

// ---------- Scraper endpoints ----------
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
  if (!username)
    return res.status(400).json({ error: "Please send a username" });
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
  if (!username)
    return res.status(400).json({ error: "Please send a username" });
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
  if (!username)
    return res.status(400).json({ error: "Please send a username" });
  try {
    const result = await getLeetCodeStats(username);
    res.json(result);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "A server error has occured" });
  }
});

router.get("/analyze", [body("userData").notEmpty()], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty())
    return res.status(400).json({ errors: errors.array() });
  const { userData } = req.body;
  try {
    const insights = await analyzeCodingPlatformData(userData);
    res.json({ insights });
  } catch (err) {
    res.status(500).json({ error: "An unknown error has occured" });
  }
});

// ---------- AUTH: register & login ----------

/**
 * POST /api/auth/register
 * body: { name, email, password, role } - role is "mentor" or "student"
 * For students, optional mentorId to attach student to a mentor
 */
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
      if (!errors.isEmpty())
        return res.status(400).json({ errors: errors.array() });

      const { name, email, password, role, mentorId } = req.body;
      const existing = await User.findOne({ email: email.toLowerCase() });
      if (existing)
        return res.status(400).json({ error: "Email already registered" });

      const salt = await bcrypt.genSalt(10);
      const passwordHash = await bcrypt.hash(password, salt);

      const newUser = new User({
        name,
        email: email.toLowerCase(),
        passwordHash,
        role,
      });

      if (role === "student") {
        // initialize empty student profile
        newUser.studentProfile = {};
      }

      const saved = await newUser.save();

      // if mentorId provided, attach student to that mentor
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

/**
 * POST /api/auth/login
 * body: { email, password }
 */
router.post(
  "/auth/login",
  [body("email").isEmail(), body("password").exists()],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty())
        return res.status(400).json({ errors: errors.array() });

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
  }
);

/**
 * GET /api/auth/me
 * returns current user profile
 */
router.get("/auth/me", authMiddleware, async (req, res) => {
  const user = req.user.toObject();
  delete user.passwordHash;
  res.json(user);
});

// ---------- Mentor endpoints ----------

/**
 * GET /api/mentors/:id
 * Public (or authenticated) - returns mentor profile and list of students (basic info)
 */
router.get("/mentors/:id", async (req, res) => {
  try {
    const mentor = await User.findById(req.params.id)
      .select("-passwordHash")
      .populate({
        path: "students",
        select: "name email role studentProfile",
      });

    if (!mentor || mentor.role !== "mentor")
      return res.status(404).json({ error: "Mentor not found" });

    res.json(mentor);
  } catch (err) {
    console.error("get mentor", err);
    res.status(500).json({ error: "Server error" });
  }
});

/**
 * PUT /api/mentors/:id
 * Authenticated mentor can update their own profile (name, email)
 */
router.put(
  "/mentors/:id",
  authMiddleware,
  requireRole("mentor"),
  async (req, res) => {
    try {
      if (req.user._id.toString() !== req.params.id.toString())
        return res
          .status(403)
          .json({ error: "Can only update your own profile" });

      const { name, email } = req.body;
      if (email && email.toLowerCase() !== req.user.email) {
        // check duplicate
        const existing = await User.findOne({ email: email.toLowerCase() });
        if (existing)
          return res.status(400).json({ error: "Email already in use" });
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
  }
);

/**
 * POST /api/mentors/:mentorId/students
 * Mentor creates a new student and attaches to them
 */
router.post(
  "/mentors/:mentorId/students",
  authMiddleware,
  requireRole("mentor"),
  [
    body("name").notEmpty(),
    body("email").isEmail(),
    body("password").isLength({ min: 6 }),
  ],
  async (req, res) => {
    try {
      // ensure logged in mentor is same as :mentorId
      if (req.user._id.toString() !== req.params.mentorId.toString())
        return res
          .status(403)
          .json({ error: "Cannot create students for other mentor" });

      const errors = validationResult(req);
      if (!errors.isEmpty())
        return res.status(400).json({ errors: errors.array() });

      const { name, email, password } = req.body;
      const existing = await User.findOne({ email: email.toLowerCase() });
      if (existing)
        return res.status(400).json({ error: "Email already registered" });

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

      // add to mentor
      const mentor = await User.findById(req.params.mentorId);
      mentor.students.push(student._id);
      await mentor.save();

      res.status(201).json({
        student: {
          id: student._id,
          name: student.name,
          email: student.email,
        },
      });
    } catch (err) {
      console.error("mentor create student error", err);
      res.status(500).json({ error: "Server error" });
    }
  }
);

// ---------- Student endpoints ----------

/**
 * GET /api/students/:id
 * - If the requester is the student themself, return full profile
 * - If the requester is a mentor who manages this student, return full profile
 * - Otherwise return limited public info
 */
router.get("/students/:id", authMiddleware, async (req, res) => {
  try {
    const student = await User.findById(req.params.id).select("-passwordHash");
    if (!student || student.role !== "student")
      return res.status(404).json({ error: "Student not found" });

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
      // limited view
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

/**
 * PUT /api/students/:id
 * - Student can update their own profile
 * - Mentor who manages the student can update the student's profile
 * Request body: fields for studentProfile, e.g.
 * { studentProfile: { college, branch, year, placed: {...}, internships: [...] } }
 */
router.put("/students/:id", authMiddleware, async (req, res) => {
  try {
    const student = await User.findById(req.params.id);
    if (!student || student.role !== "student")
      return res.status(404).json({ error: "Student not found" });

    const requester = req.user;
    const isOwner = requester._id.toString() === student._id.toString();
    const isMentorOf =
      requester.role === "mentor" &&
      requester.students.some((s) => s.toString() === student._id.toString());

    if (!isOwner && !isMentorOf)
      return res.status(403).json({ error: "Forbidden" });

    // merge updates into studentProfile
    const updates = req.body.studentProfile ?? {};
    // Optionally allow top-level name/email update
    if (req.body.name && (isOwner || isMentorOf)) {
      student.name = req.body.name;
    }
    if (req.body.email && (isOwner || isMentorOf)) {
      const existing = await User.findOne({
        email: req.body.email.toLowerCase(),
      });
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

/**
 * DELETE /api/mentors/:mentorId/students/:studentId
 * - Mentor can remove a student from their list (not deleting the student account)
 */
router.delete(
  "/mentors/:mentorId/students/:studentId",
  authMiddleware,
  requireRole("mentor"),
  requireMentorOwnsStudent,
  async (req, res) => {
    try {
      const mentor = await User.findById(req.params.mentorId);
      mentor.students = mentor.students.filter(
        (s) => s.toString() !== req.params.studentId.toString()
      );
      await mentor.save();
      res.json({ ok: true });
    } catch (err) {
      console.error("remove student", err);
      res.status(500).json({ error: "Server error" });
    }
  }
);

module.exports = router;
