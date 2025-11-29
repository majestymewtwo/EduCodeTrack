const ProfileCache = require("../models/ProfileCache");

const TIME_PERIOD = 24 * 60 * 60 * 1000;

async function getCachedOrScrape(platform, username, scraperFn) {
  const cache = await ProfileCache.findOne({ platform, username });

  if (cache) {
    const age = Date.now() - new Date(cache.lastUpdated).getTime();
    if (age < TIME_PERIOD) {
      console.log("Returning cached data for", platform, username);
      return cache.data;  
    }
  }

  // scrape fresh data
  console.log("Scraping fresh data for", platform, username);
  const scrapedData = await scraperFn(username);

  // upsert into DB
  await ProfileCache.updateOne(
    { platform, username },
    { data: scrapedData, lastUpdated: new Date() },
    { upsert: true }
  );

  return scrapedData;
}

module.exports = { getCachedOrScrape };
