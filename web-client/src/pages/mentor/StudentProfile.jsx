import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { getJSON, postJSON } from "../../utils/api";
import ReactMarkdown from "react-markdown";

/* ---------- Reusable small components ---------- */

function StatCard({ title, value }) {
  return (
    <div className="p-4 bg-white rounded-xl shadow-sm border border-gray-200">
      <p className="text-sm text-gray-500">{title}</p>
      <p className="text-xl font-semibold text-gray-800">{value ?? "—"}</p>
    </div>
  );
}

function SectionTitle({ children }) {
  return <h4 className="text-lg font-semibold text-gray-800 mb-2">{children}</h4>;
}

/* ---------- Insights button (calls /api/analyze) ---------- */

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
      setOpen(true);
    } catch (err) {
      console.error("Analysis failed", err);
      alert("Analysis failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mb-4">
      <button
        onClick={handleAnalyze}
        disabled={loading}
        className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-xl shadow-sm transition"
      >
        {loading ? "Analyzing..." : "Get Insights"}
      </button>

      {open && (
        <div className="mt-4 p-4 border rounded-xl bg-white shadow-sm">
          <div className="flex items-start justify-between">
            <h3 className="text-lg font-semibold mb-2">Insights</h3>
            <button
              onClick={() => setOpen(false)}
              className="text-sm px-2 py-1 bg-gray-100 rounded"
            >
              Close
            </button>
          </div>

          <div className="p-3 bg-gray-50 rounded-xl border max-h-72 overflow-auto prose">
            <ReactMarkdown>{insights}</ReactMarkdown>
          </div>
        </div>
      )}
    </div>
  );
}

/* ---------- Tabs to fetch platform stats ---------- */

function PlatformStatsTabs({ profile }) {
  const platforms = ["leetcode", "codechef", "skillrack"];
  const [activeTab, setActiveTab] = useState("leetcode");
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState(null);

  const leet = profile?.studentProfile?.platforms?.leetcode || "";
  const chef = profile?.studentProfile?.platforms?.codechef || "";
  const rack = profile?.studentProfile?.platforms?.skillrack || "";

  useEffect(() => {
    let mounted = true;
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
          if (mounted) setLoading(false);
          return;
        }

        const res = await getJSON(url);
        if (mounted) setData(res || {});
      } catch (err) {
        console.error(err);
        if (mounted) setData({ error: "Failed to fetch data" });
      } finally {
        if (mounted) setLoading(false);
      }
    };

    fetchData();
    return () => {
      mounted = false;
    };
  }, [activeTab, leet, chef, rack]);

  return (
    <div className="mt-6 border border-gray-300 p-6 rounded-xl shadow-sm bg-white">
      <h3 className="text-xl font-semibold mb-4 text-gray-800">Platform Stats</h3>

      {/* Tabs */}
      <div className="flex gap-2 mb-6">
        {platforms.map((p) => (
          <button
            key={p}
            onClick={() => setActiveTab(p)}
            className={`px-4 py-2 rounded-lg text-sm transition 
                ${
                  activeTab === p
                    ? "bg-green-600 text-white shadow"
                    : "bg-gray-200 hover:bg-gray-300 text-gray-800"
                }`}
          >
            {p.charAt(0).toUpperCase() + p.slice(1)}
          </button>
        ))}
      </div>

      {loading && <p className="text-gray-500">Loading...</p>}

      {!loading && !data && (
        <p className="text-gray-600 text-sm">No username set for this platform.</p>
      )}

      {!loading && data?.error && <p className="text-red-500 text-sm">{data.error}</p>}

      {!loading && data && !data.error && (
        <div className="space-y-6">
          {/* LeetCode */}
          {activeTab === "leetcode" && (
            <>
              <AnalyzeInsightsButton data={data} />

              <SectionTitle>Profile</SectionTitle>
              <div className="grid grid-cols-2 gap-4">
                <StatCard title="Ranking" value={data?.profile?.ranking ?? "—"} />
                <StatCard title="Reputation" value={data?.profile?.reputation ?? "—"} />
              </div>

              <SectionTitle>Problems Solved</SectionTitle>
              <div className="grid grid-cols-3 gap-4">
                {(data?.submitStats?.acSubmissionNum || []).map((item, idx) => (
                  <StatCard key={idx} title={item?.difficulty ?? "—"} value={item?.count ?? 0} />
                ))}
              </div>

              <SectionTitle>Badges</SectionTitle>
              <div className="flex flex-wrap gap-3">
                {(data?.badges || []).map((b, i) => (
                  <div key={i} className="p-3 bg-white rounded-xl border shadow-sm flex items-center gap-2">
                    {b?.icon && <img src={b.icon} className="h-8 w-8" alt="badge" />}
                    <p className="text-sm text-gray-700">{b?.displayName ?? "—"}</p>
                  </div>
                ))}
              </div>
            </>
          )}

          {/* CodeChef */}
          {activeTab === "codechef" && (
            <>
              <AnalyzeInsightsButton data={data} />

              <SectionTitle>Ratings</SectionTitle>
              <div className="grid grid-cols-2 gap-4">
                <StatCard title="Current Rating" value={data?.current_rating ?? "—"} />
                <StatCard title="Highest Rating" value={data?.highest_rating ?? "—"} />
              </div>

              <SectionTitle>Stats</SectionTitle>
              <div className="grid grid-cols-3 gap-4">
                <StatCard title="Problems Solved" value={data?.total_problems_solved ?? "0"} />
                <StatCard title="Contests" value={data?.contests_participated ?? "0"} />
                <StatCard title="Stars" value={data?.stars ?? "—"} />
              </div>

              <SectionTitle>Badges</SectionTitle>
              <div className="flex flex-wrap gap-3">
                {(data?.badges || []).map((b, i) => (
                  <div key={i} className="p-3 bg-white rounded-xl border shadow-sm">
                    <p className="text-sm font-medium">{b?.title ?? "—"}</p>
                    <p className="text-xs text-gray-500">{b?.description ?? ""}</p>
                  </div>
                ))}
              </div>
            </>
          )}

          {/* Skillrack */}
          {activeTab === "skillrack" && (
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
                  <div key={i} className="p-4 bg-white rounded-lg shadow-sm border">
                    <p className="font-medium">{c?.title ?? "—"}</p>
                    {c?.link && (
                      <a href={c.link} target="_blank" rel="noreferrer" className="text-green-600 underline text-sm">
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

/* ---------- Main Mentor-styled StudentProfile (read-only) ---------- */

export default function StudentProfile() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [student, setStudent] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const res = await getJSON(`/api/students/${id}`);
        if (mounted) setStudent(res);
      } catch (err) {
        console.error(err);
        alert("Failed to load student");
      } finally {
        if (mounted) setLoading(false);
      }
    })();

    return () => {
      mounted = false;
    };
  }, [id]);

  if (loading)
    return (
      <div className="w-full min-h-screen flex items-center justify-center bg-linear-120 from-blue-600 to-cyan-400 text-white text-xl">
        Loading student...
      </div>
    );

  return (
    <div className="w-full min-h-screen bg-linear-120 from-blue-600 to-cyan-400 py-8">
      {/* Simple Navbar */}
      <nav className="max-w-3xl mx-auto px-4 flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <img src="/logo.png" alt="logo" className="h-12" />
          <h1 className="text-xl font-semibold text-white">Mentor • Student View</h1>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate("/mentor/students")}
            className="bg-white text-gray-800 px-3 py-2 rounded-lg shadow-sm"
          >
            ← Back
          </button>
        </div>
      </nav>

      {/* Centered Card */}
      <div className="max-w-3xl mx-auto p-6 bg-white rounded-2xl shadow-lg border border-gray-100">
        <div className="flex items-center gap-4">
          <div className="flex-1">
            <h2 className="text-2xl font-semibold text-gray-800">
              {student.name}
            </h2>
            <p className="text-sm text-gray-600 mt-1">{student.email}</p>
            <p className="text-sm text-gray-500 mt-2">
              Student ID: <span className="font-medium text-gray-700">{student._id || id}</span>
            </p>
          </div>

          <div className="shrink-0">
            {/* Avatar / placeholder */}
            <div className="h-16 w-16 rounded-full bg-gray-100 flex items-center justify-center text-gray-500 font-semibold">
              {student.name ? student.name.charAt(0).toUpperCase() : "S"}
            </div>
          </div>
        </div>

        {/* Basic profile info */}
        <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="p-4 bg-gray-50 rounded-lg border">
            <p className="text-sm text-gray-600">College</p>
            <p className="text-gray-800 font-medium mt-1">{student.studentProfile?.college || "-"}</p>
          </div>
          <div className="p-4 bg-gray-50 rounded-lg border">
            <p className="text-sm text-gray-600">Branch</p>
            <p className="text-gray-800 font-medium mt-1">{student.studentProfile?.branch || "-"}</p>
          </div>
          <div className="p-4 bg-gray-50 rounded-lg border">
            <p className="text-sm text-gray-600">Year</p>
            <p className="text-gray-800 font-medium mt-1">{student.studentProfile?.year || "-"}</p>
          </div>
          <div className="p-4 bg-gray-50 rounded-lg border">
            <p className="text-sm text-gray-600">Placement</p>
            <p className="text-gray-800 font-medium mt-1">{student.placementStatus || "-"}</p>
          </div>
        </div>

        {/* Platform links */}
        <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="p-4 bg-white rounded-lg border shadow-sm">
            <p className="text-sm text-gray-600">LeetCode</p>
            <p className="mt-1 font-medium">{student.studentProfile?.platforms?.leetcode || "-"}</p>
          </div>
          <div className="p-4 bg-white rounded-lg border shadow-sm">
            <p className="text-sm text-gray-600">CodeChef</p>
            <p className="mt-1 font-medium">{student.studentProfile?.platforms?.codechef || "-"}</p>
          </div>
          <div className="p-4 bg-white rounded-lg border shadow-sm">
            <p className="text-sm text-gray-600">GeeksForGeeks</p>
            <p className="mt-1 font-medium">{student.studentProfile?.platforms?.geeksforgeeks || "-"}</p>
          </div>
          <div className="p-4 bg-white rounded-lg border shadow-sm">
            <p className="text-sm text-gray-600">Skillrack</p>
            {student.studentProfile?.platforms?.skillrack ? (
              <a href={student.studentProfile.platforms.skillrack} target="_blank" rel="noreferrer" className="text-green-600 underline">
                Profile Link
              </a>
            ) : (
              <p className="mt-1 font-medium">-</p>
            )}
          </div>
        </div>

        {/* Platform stats tabs (full student-dashboard style) */}
        <PlatformStatsTabs profile={student} />
      </div>
    </div>
  );
}
 