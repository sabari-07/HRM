import { apiClient } from "@/api/client";

export interface TokenPair {
  access_token: string;
  refresh_token: string;
  token_type: string;
}

export interface SignupPayload {
  first_name: string;
  last_name: string;
  email: string;
  password: string;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export const signup = async (payload: SignupPayload) => {
  const res = await apiClient.post("/auth/signup", payload);
  return res.data;
};

export const verifyEmail = async (email: string, code: string) => {
  const res = await apiClient.post<TokenPair>("/auth/verify-email", { email, code });
  return res.data;
};

export const login = async (payload: LoginPayload) => {
  const res = await apiClient.post<TokenPair>("/auth/login", payload);
  return res.data;
};

