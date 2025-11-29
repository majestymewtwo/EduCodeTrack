import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useSetRecoilState } from "recoil";
import { authState } from "../../state/authState";
import { login } from "../../utils/auth";
import { postJSON } from "../../utils/api";

export default function StudentLogin() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const navigate = useNavigate();
  const setAuth = useSetRecoilState(authState);

  const handleSubmit = (e) => {
    e.preventDefault();
    (async () => {
      try {
        const res = await postJSON(`/api/auth/login`, { email, password });
        const token = res.token;
        const role = res.user?.role ?? "student";
        login(role, token);
        setAuth({ token, role });
        navigate("/student/dashboard", { replace: true });
      } catch (err) {
        console.error("Login failed", err);
        alert(err?.body?.error || "Login failed");
      }
    })();
  };

  return (
    <section className="h-screen flex items-center justify-center bg-linear-120 from-blue-100 to-blue-300">
      <div className="p-6 bg-gray-100 rounded shadow-md w-full max-w-md border border-gray-400">
        <img src="/logo.png" alt="logo" className="h-40 mx-auto" />
        <h2 className="text-2xl mb-4 text-center">Student Login</h2>
        <form onSubmit={handleSubmit} className="space-y-3 max-w-sm">
          <div>
            <label className="block text-sm">Email</label>
            <input
              className="border-2 border-gray-300 rounded-md focus:outline-none p-2 w-full"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
          <div>
            <label className="block text-sm">Password</label>
            <input
              type="password"
              className="border-2 border-gray-300 rounded-md focus:outline-none p-2 w-full"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>
          <button className="bg-cyan-600 text-white px-4 py-2 rounded w-full cursor-pointer hover:bg-cyan-700 transition-colors duration-200">
            Login
          </button>
        </form>
      </div>
    </section>
  );
}
