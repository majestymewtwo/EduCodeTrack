const mongoose = require("mongoose");

const AnalysisCacheSchema = new mongoose.Schema({
  key: { type: String, required: true, unique: true },
  data: { type: Object, required: true },
  lastUpdated: { type: Date, default: Date.now },
});

AnalysisCacheSchema.index({ key: 1 }, { unique: true });

module.exports = mongoose.model("AnalysisCache", AnalysisCacheSchema);
