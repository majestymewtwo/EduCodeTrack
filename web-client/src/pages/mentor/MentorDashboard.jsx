import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useSetRecoilState } from "recoil";
import { authState } from "../../state/authState";
import { logout } from "../../utils/auth";
import { getJSON } from "../../utils/api";

export default function MentorDashboard() {
  const navigate = useNavigate();
  const setAuth = useSetRecoilState(authState);
  const [mentor, setMentor] = useState(null);

  useEffect(() => {
    (async () => {
      try {
        const me = await getJSON(`/api/auth/me`);
        setMentor(me);
      } catch (err) {
        console.error("Failed to load mentor", err);
      }
    })();
  }, []);

  const handleLogout = () => {
    logout();
    setAuth({ token: null, role: null });
    navigate("/mentor/login", { replace: true });
  };

  if (!mentor)
    return (
      <div className="w-full min-h-screen flex items-center justify-center bg-linear-120 from-blue-600 to-cyan-400 text-white text-xl">
        Loading mentor profile...
      </div>
    );

  return (
    <div className="w-full min-h-screen bg-linear-120 from-blue-600 to-cyan-400">
      
      {/* Top Navbar */}
      <nav className="w-full bg-white shadow-md px-6 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <img src="/logo.png" alt="logo" className="h-14" />
          <h1 className="text-xl font-semibold text-gray-700">Mentor Dashboard</h1>
        </div>

        <div className="flex items-center gap-4">
          <span className="text-gray-700 font-medium">
            {mentor.name}
          </span>
          <button
            onClick={handleLogout}
            className="bg-red-500 text-white px-4 py-2 rounded-lg hover:bg-red-600 transition"
          >
            Logout
          </button>
        </div>
      </nav>

      {/* Dashboard Content */}
      <div className="p-6 max-w-5xl mx-auto mt-6">
        
        {/* Welcome Card */}
        <div className="bg-white p-6 rounded-xl shadow-md">
          <h2 className="text-2xl font-semibold text-gray-800">
            Welcome, {mentor.name} 👋
          </h2>
          <p className="text-gray-600 mt-1">
            Email: {mentor.email}
          </p>
        </div>

        {/* Dashboard Sections */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
          
          {/* Students Section */}
          <div className="bg-white p-6 rounded-xl shadow-md hover:shadow-lg transition cursor-pointer"
            onClick={() => navigate('/mentor/students')}
          >
            <h3 className="text-xl font-semibold text-gray-800">Manage Students</h3>
            <p className="text-gray-600 mt-1">
              View, update, and track all your assigned students.
            </p>
          </div>

          {/* Profile Section */}
          <div className="bg-white p-6 rounded-xl shadow-md hover:shadow-lg transition">
            <h3 className="text-xl font-semibold text-gray-800">My Profile</h3>
            <p className="text-gray-600 mt-1">
              Update your information and account settings.
            </p>
          </div>

          {/* Reports Section */}
          <div className="bg-white p-6 rounded-xl shadow-md hover:shadow-lg transition">
            <h3 className="text-xl font-semibold text-gray-800">Reports</h3>
            <p className="text-gray-600 mt-1">
              View student progress analytics, performance charts, etc.
            </p>
          </div>

          {/* Notifications Section */}
          <div className="bg-white p-6 rounded-xl shadow-md hover:shadow-lg transition">
            <h3 className="text-xl font-semibold text-gray-800">Notifications</h3>
            <p className="text-gray-600 mt-1">
              See updates, announcements, and important alerts.
            </p>
          </div>

        </div>
      </div>
    </div>
  );
}
