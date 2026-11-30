import type { Role } from "./types";

export const ADMIN_EMAILS = ["AntJack4600@gmail.com"];

export function isAdminEmail(email: string | null | undefined): boolean {
  if (!email) return false;
  return ADMIN_EMAILS.some((e) => e.toLowerCase() === email.toLowerCase());
}

export function isAdmin(role: string | null | undefined, email: string | null | undefined): boolean {
  if (role === "admin") return true;
  if (isAdminEmail(email)) return true;
  return false;
}

export function isCreatorOrAdmin(role: string | null | undefined, email: string | null | undefined): boolean {
  if (isAdmin(role, email)) return true;
  return role === "creator";
}

export function toRole(r: unknown): Role {
  if (r === "admin" || r === "creator") return r;
  return "user";
}
