import React, { useEffect, useState } from "react";
import { useSetRecoilState } from "recoil";
import { useNavigate } from "react-router-dom";
import { authState } from "../../state/authState";
import { logout } from "../../utils/auth";
import { getJSON, postJSON, putJSON } from "../../utils/api";
import ReactMarkdown from "react-markdown";

function AnalyzeInsightsButton({ data }) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [insights, setInsights] = useState(null);

  const handleAnalyze = async () => {
    try {
      setLoading(true);

      const body = { userData: data || {} };
      const res = await postJSON(`/api/analyze`, body);

      setInsights(res?.insights || "No insights returned.");
      setOpen(true); // auto open results
    } catch (err) {
      console.error(err);
      alert("Analysis failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mb-6">
      {/* Main Button */}
      <button
        onClick={handleAnalyze}
        disabled={loading}
        className="px-4 py-2 bg-gray-900 text-white rounded-xl shadow-sm hover:opacity-90 transition"
      >
        {loading ? "Analyzing..." : "Get Insights"}
      </button>

      {/* Insights Panel */}
      {open && (
        <div className="mt-4 p-4 border rounded-xl bg-white shadow-sm">
          <h3 className="text-lg font-semibold mb-2">Insights</h3>

          <div className="p-3 bg-gray-50 rounded-xl border max-h-72 overflow-auto prose">
            <ReactMarkdown>{insights}</ReactMarkdown>
          </div>

          <button
            onClick={() => setOpen(false)}
            className="mt-3 px-3 py-1 text-sm bg-gray-200 rounded-lg hover:bg-gray-300"
          >
            Close
          </button>
        </div>
      )}
    </div>
  );
}

function StatCard({ title, value }) {
  return (
    <div className="p-4 bg-white rounded-xl shadow-sm border border-gray-200">
      <p className="text-sm text-gray-500">{title}</p>
      <p className="text-xl font-semibold text-gray-800">{value || "-"}</p>
    </div>
  );
}

function SectionTitle({ children }) {
  return (
    <h4 className="text-lg font-semibold text-gray-800 mb-2">{children}</h4>
  );
}

function PlatformStatsTabs({ profile }) {
  const platforms = ["leetcode", "codechef", "skillrack"];
  const [activeTab, setActiveTab] = useState("leetcode");
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState(null);

  const leet = profile?.studentProfile?.platforms?.leetcode || "";
  const chef = profile?.studentProfile?.platforms?.codechef || "";
  const rack = profile?.studentProfile?.platforms?.skillrack || "";

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      setData(null);

      try {
        let url = "";

        if (activeTab === "leetcode" && leet)
          url = `/api/leetcode?username=${encodeURIComponent(leet)}`;

        if (activeTab === "codechef" && chef)
          url = `/api/codechef?username=${encodeURIComponent(chef)}`;

        if (activeTab === "skillrack" && rack)
          url = `/api/skillrack?profileurl=${encodeURIComponent(rack)}`;

        if (!url) {
          setLoading(false);
          return;
        }

        const res = await getJSON(url);
        setData(res || {});
      } catch (err) {
        console.error(err);
        setData({ error: "Failed to fetch data" });
      }

      setLoading(false);
    };

    fetchData();
  }, [activeTab, leet, chef, rack]);

  return (
    <div className="mt-6 border border-gray-300 p-6 rounded-xl shadow-sm bg-white">
      <h3 className="text-xl font-semibold mb-4 text-gray-800">
        Platform Stats
      </h3>

      {/* Tabs */}
      <div className="flex gap-2 mb-6">
        {platforms.map((p) => (
          <button
            key={p}
            onClick={() => setActiveTab(p)}
            className={`px-4 py-2 rounded-lg text-sm transition 
                ${
                  activeTab === p
                    ? "bg-blue-600 text-white shadow"
                    : "bg-gray-200 hover:bg-gray-300 text-gray-800"
                }`}
          >
            {p.charAt(0).toUpperCase() + p.slice(1)}
          </button>
        ))}
      </div>

      {/* Loading */}
      {loading && <p className="text-gray-500">Loading...</p>}

      {/* No username */}
      {!loading && !data && (
        <p className="text-gray-600 text-sm">
          No username set for this platform.
        </p>
      )}

      {/* Error */}
      {!loading && data?.error && (
        <p className="text-red-500 text-sm">{data.error}</p>
      )}

      {/* Dashboard */}
      {!loading && data && !data.error && (
        <div className="space-y-6">
          {/* ---------------- LEETCODE ---------------- */}
          {activeTab === "leetcode" && data && (
            <>
              <AnalyzeInsightsButton data={data} />

              <SectionTitle>Profile</SectionTitle>
              <div className="grid grid-cols-2 gap-4">
                <StatCard
                  title="Ranking"
                  value={data?.profile?.ranking ?? "—"}
                />
                <StatCard
                  title="Reputation"
                  value={data?.profile?.reputation ?? "—"}
                />
              </div>

              <SectionTitle>Problems Solved</SectionTitle>
              <div className="grid grid-cols-3 gap-4">
                {(data?.submitStats?.acSubmissionNum || []).map((item, idx) => (
                  <StatCard
                    key={idx}
                    title={item?.difficulty ?? "—"}
                    value={item?.count ?? 0}
                  />
                ))}
              </div>

              <SectionTitle>Badges</SectionTitle>
              <div className="flex flex-wrap gap-3">
                {(data?.badges || []).map((b, i) => (
                  <div
                    key={i}
                    className="p-3 bg-white rounded-xl border shadow-sm flex items-center gap-2"
                  >
                    {b?.icon && (
                      <img src={b.icon} className="h-8 w-8" alt="badge" />
                    )}
                    <p className="text-sm text-gray-700">
                      {b?.displayName ?? "—"}
                    </p>
                  </div>
                ))}
              </div>
            </>
          )}

          {/* ---------------- CODECHEF ---------------- */}
          {activeTab === "codechef" && data && (
            <>
              <AnalyzeInsightsButton data={data} />

              <SectionTitle>Ratings</SectionTitle>
              <div className="grid grid-cols-2 gap-4">
                <StatCard
                  title="Current Rating"
                  value={data?.current_rating ?? "—"}
                />
                <StatCard
                  title="Highest Rating"
                  value={data?.highest_rating ?? "—"}
                />
              </div>

              <SectionTitle>Stats</SectionTitle>
              <div className="grid grid-cols-3 gap-4">
                <StatCard
                  title="Problems Solved"
                  value={data?.total_problems_solved ?? "0"}
                />
                <StatCard
                  title="Contests"
                  value={data?.contests_participated ?? "0"}
                />
                <StatCard title="Stars" value={data?.stars ?? "—"} />
              </div>

              <SectionTitle>Badges</SectionTitle>
              <div className="flex flex-wrap gap-3">
                {(data?.badges || []).map((b, i) => (
                  <div
                    key={i}
                    className="p-3 bg-white rounded-xl border shadow-sm"
                  >
                    <p className="text-sm font-medium">{b?.title ?? "—"}</p>
                    <p className="text-xs text-gray-500">
                      {b?.description ?? ""}
                    </p>
                  </div>
                ))}
              </div>
            </>
          )}

          {/* ---------------- SKILLRACK ---------------- */}
          {activeTab === "skillrack" && data && (
            <>
              <AnalyzeInsightsButton data={data} />

              <SectionTitle>Skillrack Stats</SectionTitle>
              <div className="grid grid-cols-3 gap-4">
                {Object.entries(data?.stats || {}).map(([key, value]) => (
                  <StatCard key={key} title={key} value={value ?? "0"} />
                ))}
              </div>

              <SectionTitle>Certificates</SectionTitle>

              <div className="max-h-56 overflow-auto space-y-3 pr-2">
                {(data?.certificates || []).map((c, i) => (
                  <div
                    key={i}
                    className="p-4 bg-white rounded-lg shadow-sm border"
                  >
                    <p className="font-medium">{c?.title ?? "—"}</p>
                    {c?.link && (
                      <a
                        href={c.link}
                        target="_blank"
                        className="text-blue-600 underline text-sm"
                      >
                        View Certificate
                      </a>
                    )}
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}


export default function StudentDashboard() {
  const setAuth = useSetRecoilState(authState);
  const navigate = useNavigate();
  const [profile, setProfile] = useState(null);
  const [insights, setInsights] = useState(null);

  useEffect(() => {
    (async () => {
      try {
        const me = await getJSON(`/api/auth/me`);
        setProfile(me);
      } catch (err) {
        console.error("Failed to load profile", err);
      }
    })();
  }, []);

  const handleLogout = () => {
    logout();
    setAuth({ token: null, role: null });
    navigate("/student/login", { replace: true });
  };

  const handleSaveProfile = async () => {
    try {
      const body = { studentProfile: profile.studentProfile };
      const res = await putJSON(`/api/students/${profile._id}`, body);
      setProfile(res);
      alert("Profile saved");
    } catch (err) {
      console.error(err);
      alert("Save failed");
    }
  };

  if (!profile) return <div className="p-6">Loading profile...</div>;

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 p-6">
      <h2 className="text-2xl mb-4">Student Dashboard</h2>
      <p className="mb-2">
        Welcome, {profile.name} ({profile.email})
      </p>

      <div className="border border-gray-300 p-6 rounded-xl shadow-sm bg-white">
        <h3 className="text-xl font-semibold mb-4 text-gray-800">Profile</h3>

        {/* College */}
        <label className="block text-sm text-gray-600 mb-1">College</label>
        <input
          spellCheck={false}
          value={profile.studentProfile?.college || ""}
          onChange={(e) =>
            setProfile({
              ...profile,
              studentProfile: {
                ...(profile.studentProfile || {}),
                college: e.target.value,
              },
            })
          }
          className="w-full mb-4 p-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400"
        />

        {/* Branch */}
        <label className="block text-sm text-gray-600 mb-1">Branch</label>
        <input
          spellCheck={false}
          value={profile.studentProfile?.branch || ""}
          onChange={(e) =>
            setProfile({
              ...profile,
              studentProfile: {
                ...(profile.studentProfile || {}),
                branch: e.target.value,
              },
            })
          }
          className="w-full mb-4 p-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400"
        />

        {/* LeetCode */}
        <label className="block text-sm text-gray-600 mb-1">
          LeetCode Username
        </label>
        <input
          spellCheck={false}
          value={profile.studentProfile?.platforms?.leetcode || ""}
          onChange={(e) =>
            setProfile({
              ...profile,
              studentProfile: {
                ...(profile.studentProfile || {}),
                platforms: {
                  ...(profile.studentProfile?.platforms || {}),
                  leetcode: e.target.value,
                },
              },
            })
          }
          className="w-full mb-4 p-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400"
        />

        {/* CodeChef */}
        <label className="block text-sm text-gray-600 mb-1">
          CodeChef Username
        </label>
        <input
          spellCheck={false}
          value={profile.studentProfile?.platforms?.codechef || ""}
          onChange={(e) =>
            setProfile({
              ...profile,
              studentProfile: {
                ...(profile.studentProfile || {}),
                platforms: {
                  ...(profile.studentProfile?.platforms || {}),
                  codechef: e.target.value,
                },
              },
            })
          }
          className="w-full mb-4 p-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400"
        />

        {/* GFG */}
        <label className="block text-sm text-gray-600 mb-1">
          GeeksForGeeks Username
        </label>
        <input
          spellCheck={false}
          value={profile.studentProfile?.platforms?.geeksforgeeks || ""}
          onChange={(e) =>
            setProfile({
              ...profile,
              studentProfile: {
                ...(profile.studentProfile || {}),
                platforms: {
                  ...(profile.studentProfile?.platforms || {}),
                  geeksforgeeks: e.target.value,
                },
              },
            })
          }
          className="w-full mb-4 p-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400"
        />

        {/* Skillrack */}
        <label className="block text-sm text-gray-600 mb-1">
          Skillrack Profile URL
        </label>
        <input
          spellCheck={false}
          value={profile.studentProfile?.platforms?.skillrack || ""}
          onChange={(e) =>
            setProfile({
              ...profile,
              studentProfile: {
                ...(profile.studentProfile || {}),
                platforms: {
                  ...(profile.studentProfile?.platforms || {}),
                  skillrack: e.target.value,
                },
              },
            })
          }
          className="w-full mb-6 p-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400"
        />

        {/* Buttons */}
        <div className="flex gap-3">
          <button
            onClick={handleSaveProfile}
            className="flex-1 bg-blue-600 hover:bg-blue-700 text-white py-2 rounded-lg transition"
          >
            Save Profile
          </button>

          <button
            onClick={handleLogout}
            className="flex-1 bg-red-500 hover:bg-red-600 text-white py-2 rounded-lg transition"
          >
            Logout
          </button>
        </div>
      </div>

      <PlatformStatsTabs profile={profile} />

      {insights && (
        <div className="mt-4 border p-3">
          <h3 className="text-lg">Insights</h3>
          <pre className="whitespace-pre-wrap">
            {typeof insights === "string"
              ? insights
              : JSON.stringify(insights, null, 2)}
          </pre>
        </div>
      )}
    </div>
  );
}
