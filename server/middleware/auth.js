// middleware/auth.js
const jwt = require("jsonwebtoken");
const User = require("../models/User");

const JWT_SECRET = process.env.JWT_SECRET || "change_this";
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || "7d";

function signToken(payload) {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });
}

async function authMiddleware(req, res, next) {
  const authHeader = req.headers.authorization || "";
  const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7) : null;
  if (!token) return res.status(401).json({ error: "No token provided" });

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    const user = await User.findById(decoded.id).select("-passwordHash");
    if (!user) return res.status(401).json({ error: "Invalid token user" });
    req.user = user;
    next();
  } catch (err) {
    console.error("auth error:", err);
    return res.status(401).json({ error: "Invalid or expired token" });
  }
}

/**
 * requireRole('mentor') - middleware ensuring authenticated user has right role
 */
function requireRole(role) {
  return (req, res, next) => {
    if (!req.user) return res.status(401).json({ error: "Not authenticated" });
    if (req.user.role !== role)
      return res.status(403).json({ error: "Forbidden: wrong role" });
    next();
  };
}

/**
 * requireMentorOwnsStudent - checks req.user is mentor and owns the studentId path param
 */
async function requireMentorOwnsStudent(req, res, next) {
  try {
    const mentor = req.user;
    if (!mentor) return res.status(401).json({ error: "Not authenticated" });
    if (mentor.role !== "mentor") return res.status(403).json({ error: "Forbidden - not a mentor" });

    const studentId = req.params.studentId || req.params.id;
    if (!studentId) return res.status(400).json({ error: "Missing student id in params" });

    const owns = mentor.students.some((s) => s.toString() === studentId.toString());
    if (!owns) return res.status(403).json({ error: "Forbidden - you don't manage this student" });

    next();
  } catch (err) {
    console.error("ownership check error", err);
    res.status(500).json({ error: "Server error" });
  }
}

module.exports = { signToken, authMiddleware, requireRole, requireMentorOwnsStudent };
