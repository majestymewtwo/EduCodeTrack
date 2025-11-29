const API_BASE = import.meta.env.VITE_API_BASE || "";
import { getToken } from "./auth";

async function fetchJSON(path, opts = {}) {
  const headers = opts.headers ? { ...opts.headers } : {};
  headers["Content-Type"] = headers["Content-Type"] || "application/json";

  const token = getToken();
  if (token) headers["Authorization"] = `Bearer ${token}`;

  const res = await fetch(`${API_BASE}${path}`, { ...opts, headers });

  if (!res.ok) {
    const text = await res.text().catch(() => null);
    let err = new Error(`HTTP ${res.status}`);
    err.status = res.status;
    try {
      err.body = text ? JSON.parse(text) : text;
    } catch (e) {
      err.body = text;
    }
    throw err;
  }

  const contentType = res.headers.get("content-type") || "";
  if (contentType.includes("application/json")) return res.json();
  return res.text();
}

export async function postJSON(path, body) {
  return fetchJSON(path, { method: "POST", body: JSON.stringify(body) });
}

export async function putJSON(path, body) {
  return fetchJSON(path, { method: "PUT", body: JSON.stringify(body) });
}

export async function getJSON(path) {
  return fetchJSON(path, { method: "GET" });
}

export default { postJSON, putJSON, getJSON };
