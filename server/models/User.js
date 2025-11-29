const mongoose = require("mongoose");

const StudentProfileSchema = new mongoose.Schema({
  college: { type: String },
  branch: { type: String },
  year: { type: String }, // e.g. "3rd"
  rollNumber: { type: String },
  transcriptLink: { type: String },
  placed: {
    isPlaced: { type: Boolean, default: false },
    company: { type: String },
    package: { type: String }, // could be number or string
    placedOn: { type: Date },
  },
  internships: [
    {
      company: String,
      role: String,
      startDate: Date,
      endDate: Date,
      details: String,
    },
  ],
  extra: { type: mongoose.Schema.Types.Mixed },
  platforms: {
    leetcode: { type: String },
    codechef: { type: String },
    geeksforgeeks: { type: String },
    skillrack: { type: String }, // skillrack is a URL
  },
});

const UserSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true, lowercase: true },
    passwordHash: { type: String, required: true },
    role: {
      type: String,
      enum: ["mentor", "student"],
      required: true,
    },
    // For mentors:
    students: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }], // only if role === 'mentor'

    // For students:
    studentProfile: StudentProfileSchema,

    // metadata
    createdAt: { type: Date, default: Date.now },
    updatedAt: { type: Date, default: Date.now },
  },
  {
    timestamps: true,
  }
);

UserSchema.pre("save", function (next) {
  this.updatedAt = new Date();
  next();
});

module.exports = mongoose.model("User", UserSchema);
