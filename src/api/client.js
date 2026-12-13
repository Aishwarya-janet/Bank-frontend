const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:8081";

export function getToken() {
  return localStorage.getItem("trustbank_token");
}

export function setToken(token) {
  if (token) {
    localStorage.setItem("trustbank_token", token);
  } else {
    localStorage.removeItem("trustbank_token");
  }
}

export async function apiRequest(path, { method = "GET", body, auth = true } = {}) {
  const headers = {};
  if (body !== undefined) {
    headers["Content-Type"] = "application/json";
  }

  const token = getToken();
  if (auth && token) {
    headers["Authorization"] = token.startsWith("Bearer ") ? token : `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  const text = await response.text();
  let data = null;
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = text;
    }
  }

  if (!response.ok) {
    const message =
      (data && (data.message || data.error)) ||
      `Request failed with status ${response.status}`;
    const error = new Error(message);
    error.fieldErrors = data?.fieldErrors || null;
    throw error;
  }

  return data;
}