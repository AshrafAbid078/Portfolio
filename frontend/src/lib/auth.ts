import { clientFetch } from "@/lib/api/client";

export interface UserSession {
  email: string;
  role: string;
}

export async function loginAdmin(email: string, password: string): Promise<void> {
  await clientFetch<{ message: string }>("/auth/login", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });
}

export async function logoutAdmin(): Promise<void> {
  try {
    await clientFetch<{ message: string }>("/auth/logout", {
      method: "POST",
    });
  } catch (err) {
    console.warn("Logout request failed:", err);
  }
}

export async function checkSession(): Promise<UserSession | null> {
  try {
    const user = await clientFetch<UserSession>("/auth/me");
    return user;
  } catch {
    return null;
  }
}

export async function requestPasswordReset(email: string): Promise<string> {
  const res = await clientFetch<{ message: string }>("/auth/forgot-password", {
    method: "POST",
    body: JSON.stringify({ email }),
  });
  return res.message;
}

export async function resetPasswordWithToken(token: string, password: string): Promise<string> {
  const res = await clientFetch<{ message: string }>("/auth/reset-password", {
    method: "POST",
    body: JSON.stringify({ token, password }),
  });
  return res.message;
}
