import { createContext, useContext, useEffect, useState } from "react";
import { loginUser as loginApi, googleLoginUser as googleLoginApi } from "../services/authService";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const accessToken = localStorage.getItem("accessToken");
    const storedUser = localStorage.getItem("user");
    if (!accessToken || !storedUser) {
      localStorage.removeItem("user");
      return null;
    }
    try {
      return JSON.parse(storedUser);
    } catch (error) {
      console.error("Failed to restore user:", error);
      localStorage.removeItem("user");
      localStorage.removeItem("accessToken");
      return null;
    }
  });

  useEffect(() => {
    const handleSessionInvalidated = () => {
      localStorage.removeItem("user");
      setUser(null);
    };
    window.addEventListener("auth:logout", handleSessionInvalidated);
    return () => window.removeEventListener("auth:logout", handleSessionInvalidated);
  }, []);

  const saveSession = (data) => {
    localStorage.setItem("accessToken", data.accessToken);
    localStorage.setItem("refreshToken", data.refreshToken);
    localStorage.setItem("user", JSON.stringify(data.user));
    setUser(data.user);
    return data;
  };

  const login = async (loginData) => saveSession(await loginApi(loginData));
  const loginWithGoogle = async (credential, role) => saveSession(await googleLoginApi(credential, role));
  const logout = () => {
    localStorage.removeItem("accessToken");
    localStorage.removeItem("refreshToken");
    localStorage.removeItem("user");
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading: false, isAuthenticated: !!user, login, loginWithGoogle, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  return useContext(AuthContext);
}