import React from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { RecoilRoot } from "recoil";
import ProtectedRoute from "./components/ProtectedRoute";

import StudentLogin from "./pages/student/StudentLogin";
import StudentDashboard from "./pages/student/StudentDashboard";

import MentorLogin from "./pages/mentor/MentorLogin";
import MentorDashboard from "./pages/mentor/MentorDashboard";
import MentorStudents from "./pages/mentor/MentorStudents";
import StudentProfile from "./pages/mentor/StudentProfile";
import MentorRegister from "./pages/mentor/MentorRegister";

function App() {
  return (
    <RecoilRoot>
      <BrowserRouter>
        <Routes>
          {/* Student routes */}
          <Route path="/student/login" element={<StudentLogin />} />
          <Route
            path="/student/dashboard"
            element={
              <ProtectedRoute allowedRoles={["student"]}>
                <StudentDashboard />
              </ProtectedRoute>
            }
          />

          {/* Mentor routes */}
          <Route path="/mentor/login" element={<MentorLogin />} />
          <Route path="/mentor/register" element={<MentorRegister />} />
          <Route
            path="/mentor/dashboard"
            element={
              <ProtectedRoute allowedRoles={["mentor"]}>
                <MentorDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/mentor/students"
            element={
              <ProtectedRoute allowedRoles={["mentor"]}>
                <MentorStudents />
              </ProtectedRoute>
            }
          />
          <Route
            path="/mentor/students/:id"
            element={
              <ProtectedRoute allowedRoles={["mentor"]}>
                <StudentProfile />
              </ProtectedRoute>
            }
          />

          {/* Default route */}
          <Route path="/" element={<Navigate to="/student/login" replace />} />
        </Routes>
      </BrowserRouter>
    </RecoilRoot>
  );
}

export default App;
