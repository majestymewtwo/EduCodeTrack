// Simple localStorage-based auth helpers
export function login(role, token) {
  localStorage.setItem("ect_role", role);
  localStorage.setItem("ect_token", token);
}

export function logout() {
  localStorage.removeItem("ect_role");
  localStorage.removeItem("ect_token");
}

export function getToken() {
  return localStorage.getItem("ect_token");
}

export function getRole() {
  return localStorage.getItem("ect_role");
}

export function isAuthenticated() {
  const t = getToken();
  return !!t;
}
