import { apiRequest } from "../../lib/api";
import type { AuthResponse, User } from "./auth-types";

export function registerRequest(input: { name: string; email: string; password: string }) {
  return apiRequest<AuthResponse>("/auth/register", {
    method: "POST",
    body: input
  });
}

export function loginRequest(input: { email: string; password: string }) {
  return apiRequest<AuthResponse>("/auth/login", {
    method: "POST",
    body: input
  });
}

export function meRequest(token: string) {
  return apiRequest<{ user: User }>("/auth/me", {
    token
  });
}
