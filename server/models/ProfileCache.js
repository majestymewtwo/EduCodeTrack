const mongoose = require("mongoose");

const ProfileCacheSchema = new mongoose.Schema({
  platform: { type: String, required: true },   // leetcode/gfg etc.
  username: { type: String, required: true },
  data: { type: Object, required: true },
  lastUpdated: { type: Date, default: Date.now },
});

ProfileCacheSchema.index({ platform: 1, username: 1 }, { unique: true });

module.exports = mongoose.model("ProfileCache", ProfileCacheSchema);
