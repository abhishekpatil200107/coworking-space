import api from "./api";

export const registerUser = async (userData) => (await api.post("/auth/register", userData)).data;
export const loginUser = async (loginData) => (await api.post("/auth/login", loginData)).data;
export const googleLoginUser = async (credential, role) => (await api.post("/auth/google", { credential, role })).data;
export const requestPasswordReset = async (email) => (await api.post("/auth/forgot-password", { email })).data;
export const resetPassword = async (token, password) => (await api.post("/auth/reset-password", { token, password })).data;