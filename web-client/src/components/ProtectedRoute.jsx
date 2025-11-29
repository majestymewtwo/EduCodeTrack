import React from "react";
import { Navigate } from "react-router-dom";
import { isAuthenticated, getRole } from "../utils/auth";

// children: component to render. allowedRoles: array like ["student"] or ["mentor"]
export default function ProtectedRoute({ children, allowedRoles = [] }) {
  if (!isAuthenticated()) {
    // Not logged in — redirect to appropriate login (default student)
    const target = allowedRoles.includes("mentor") ? "/mentor/login" : "/student/login";
    return <Navigate to={target} replace />;
  }

  const role = getRole();
  if (allowedRoles.length > 0 && !allowedRoles.includes(role)) {
    // Logged in but wrong role — send to their dashboard
    const redirect = role === "mentor" ? "/mentor/dashboard" : "/student/dashboard";
    return <Navigate to={redirect} replace />;
  }

  return children;
}
