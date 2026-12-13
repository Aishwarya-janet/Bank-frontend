import { createContext, useContext, useState } from "react";
import { apiRequest, getToken, setToken } from "../api/client";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setTokenState] = useState(() => getToken());

  async function login(credentials) {
    const data = await apiRequest("/api/auth/login", {
      method: "POST",
      body: credentials,
      auth: false,
    });
    const receivedToken = data?.token || data?.accessToken || "";
    setToken(receivedToken);
    setTokenState(receivedToken);
    return data;
  }

  async function register(payload) {
    return apiRequest("/api/auth/register", {
      method: "POST",
      body: payload,
      auth: false,
    });
  }

  function logout() {
    setToken(null);
    setTokenState(null);
  }

  return (
    <AuthContext.Provider
      value={{ token, isAuthenticated: Boolean(token), login, register, logout }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}