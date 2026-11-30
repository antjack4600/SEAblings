/**
 * roles.ts — authorization helpers for admin/creator checks.
 * Responsibility: decide admin/creator privileges from a stored role or the
 * email allowlist, and normalize arbitrary role values coming from storage.
 * Exported API: ADMIN_EMAILS, isAdminEmail(), isAdmin(), isCreatorOrAdmin(), toRole().
 * Invariants: allowlist matching is case-insensitive; a stored "admin" role or an
 * allowlisted email grants admin; unrecognized values degrade to "user".
 */
import type { Role } from "./types";

export const ADMIN_EMAILS = ["AntJack4600@gmail.com"];

export function isAdminEmail(email: string | null | undefined): boolean {
  // Null/empty emails (e.g. phone-only accounts) can never match the allowlist.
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

// Storage/API values are untrusted: anything other than the two privileged
// roles is normalized to the least-privilege "user" role.
export function toRole(r: unknown): Role {
  if (r === "admin" || r === "creator") return r;
  return "user";
}
