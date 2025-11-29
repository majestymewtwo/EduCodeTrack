import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { postJSON } from "../../utils/api";
import { login } from "../../utils/auth";
import { useSetRecoilState } from "recoil";
import { authState } from "../../state/authState";

export default function MentorRegister() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const navigate = useNavigate();
  const setAuth = useSetRecoilState(authState);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await postJSON(`/api/auth/register`, {
        name,
        email,
        password,
        role: "mentor",
      });

      const token = res.token;
      login("mentor", token);
      setAuth({ token, role: "mentor" });
      navigate("/mentor/dashboard", { replace: true });
    } catch (err) {
      console.error("Register failed", err);
      alert(err?.body?.error || "Register failed");
    }
  };

  return (
    <div className="w-full min-h-screen flex items-center justify-center bg-linear-120 from-blue-600 to-cyan-400 p-4">
      <div className="bg-white shadow-lg rounded-xl p-8 w-full max-w-sm border border-gray-100">
        <img src="/logo.png" alt="logo" className="h-40 mx-auto" />

        <h2 className="text-2xl font-semibold text-gray-800 mb-6 text-center">
          Mentor Register
        </h2>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-sm font-medium text-gray-600 mb-1">
              Name
            </label>
            <input
              className="border border-gray-300 p-2 w-full rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-600 mb-1">
              Email
            </label>
            <input
              className="border border-gray-300 p-2 w-full rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
              value={email}
              type="email"
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-600 mb-1">
              Password
            </label>
            <input
              type="password"
              className="border border-gray-300 p-2 w-full rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>
          <Link to="/mentor/login" className="text-sm text-blue-600 hover:underline mb-2 block">
            Already have an account? Login
          </Link>

          <button className="w-full bg-blue-600 hover:bg-blue-700 transition text-white py-2.5 rounded-lg font-medium">
            Register
          </button>
        </form>
      </div>
    </div>
  );
}
