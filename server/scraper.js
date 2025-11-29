const axios = require("axios");
const cheerio = require("cheerio");

const getSkillRackStats = async (url) => {
  // --- Requesting Page ---
  const { data } = await axios.get(url);

  const $ = cheerio.load(data);
  const result = {};

  // --- Stats ---
  const stats = {};
  $("div.statistic").each((_, el) => {
    const value = $(el).find("div.value").text().trim();
    const label = $(el).find("div.label").text().trim();
    stats[label] = value;
  });
  result.stats = stats;

  // --- Certificates ---
  const certificates = [];
  $("div.ui.brown.card .content").each((_, el) => {
    const title = $(el).find("b").text().trim();
    const date = $(el).find("i.clock.icon.green").next().text().trim();
    const link = $(el).find("a").attr("href");
    certificates.push({ title, date, link });
  });

  result.certificates = certificates;
  result.total_certificates_count = certificates.length;
  return result;
};

const getGeeksForGeeksStats = async (username) => {
  const url = `https://www.geeksforgeeks.org/user/${username}`;
  const { data } = await axios.get(url);
  const $ = cheerio.load(data);

  const scriptTag = $("#__NEXT_DATA__");
  const jsonStr = scriptTag.text();
  const parsed = JSON.parse(jsonStr);

  const userInfo = parsed.props.pageProps.userInfo;
  const submissions = parsed.props.pageProps.userSubmissionsInfo;
  const heatmap = parsed.props.pageProps.heatMapData;

  return {
    info: userInfo,
    submissions,
    heatmap,
  };
};

const getCodeChefStats = async (username) => {
  const url = `https://www.codechef.com/users/${username}`;
  const { data } = await axios.get(url);
  const $ = cheerio.load(data);
  const stats = {};

  // --- Header Info ---
  const header = $("div.user-details-container");
  if (header.length) {
    const name = header.find("h1.h2-style").text().trim() || null;
    const username = header.find("span.m-username--link").text().trim() || null;
    const country = header.find("span.user-country-name").text().trim() || null;
    const institutionLi = header
      .find("li")
      .filter((_, el) => $(el).text().includes("Institution"));
    const institution = institutionLi.find("span").text().trim() || null;

    Object.assign(stats, { name, username, country, institution });
  }

  // --- Rating Info ---
  const ratingHeader = $("div.widget-rating");
  if (ratingHeader.length) {
    const currentRating = ratingHeader.find("div.rating-number").text().trim();
    const highestRating = ratingHeader
      .find("small")
      .text()
      .replace("Highest Rating ", "")
      .trim();
    const stars = ratingHeader.find("div.rating-star").text().trim();

    stats.current_rating = currentRating || null;
    stats.highest_rating = highestRating || null;
    stats.stars = stars || null;

    const rankItems = ratingHeader.find("li");
    if (rankItems.length >= 2) {
      stats.global_rank = $(rankItems[0]).find("strong").text().trim();
      stats.country_rank = $(rankItems[1]).find("strong").text().trim();
    }
  }

  // --- Contests Participated ---
  const contestCount = $("div.contest-participated-count");
  if (contestCount.length) {
    stats.contests_participated = contestCount.text().split(":").pop().trim();
  }

  // --- Problems Solved ---
  const problemsSolved = $("h3").filter((_, el) =>
    $(el).text().includes("Total Problems Solved")
  );
  if (problemsSolved.length) {
    stats.total_problems_solved = problemsSolved
      .text()
      .replace("Total Problems Solved:", "")
      .trim();
  }

  // --- Badges ---
  const badges = [];
  $("div.badge").each((_, el) => {
    const title = $(el).find("p.badge__title").text().trim() || null;
    const description =
      $(el).find("p.badge__description").text().trim() || null;
    badges.push({ title, description });
  });
  stats.badges = badges;

  return stats;
};

const getLeetCodeStats = async (username) => {
  const url = "https://leetcode.com/graphql";
  const query = {
    query: `
      query getUserProfile($username: String!) {
        matchedUser(username: $username) {
          username
          profile {
            realName
            userAvatar
            aboutMe
            countryName
            ranking
            reputation
            school
          }
          submitStats {
            acSubmissionNum {
              difficulty
              count
              submissions
            }
          }
          badges {
            id
            name
            displayName
            icon
          }
          languageProblemCount {
            languageName
            problemsSolved
          }
        }
      }
    `,
    variables: { username },
  };

  const res = await axios.post(url, query, {
    headers: {
      "Content-Type": "application/json",
      "User-Agent": "Mozilla/5.0",
      "Referer": `https://leetcode.com/${username}/`,
    },
  });

  return res.data.data.matchedUser;
};

module.exports = {
  getSkillRackStats,
  getGeeksForGeeksStats,
  getCodeChefStats,
  getLeetCodeStats,
};
