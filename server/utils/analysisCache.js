const crypto = require("crypto");
const AnalysisCache = require("../models/AnalysisCache");

const TIME_PERIOD = 24 * 60 * 60 * 1000; // 24 hours

function makeKeyForUserData(userData) {
  const json = JSON.stringify(userData);
  return crypto.createHash("sha256").update(json).digest("hex");
}

async function getCachedAnalysis(userData, analyzeFn) {
  const key = makeKeyForUserData(userData);
  const cache = await AnalysisCache.findOne({ key });

  if (cache) {
    const age = Date.now() - new Date(cache.lastUpdated).getTime();
    if (age < TIME_PERIOD) {
      console.log("Returning cached analysis for key", key);
      return cache.data;
    }
  }

  console.log("Generating fresh analysis for key", key);
  const result = await analyzeFn(userData);

  await AnalysisCache.updateOne(
    { key },
    { data: result, lastUpdated: new Date() },
    { upsert: true }
  );

  return result;
}

module.exports = { getCachedAnalysis };
