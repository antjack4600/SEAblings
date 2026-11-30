// src/hooks/useRole.ts — resolves the signed-in user's role for UI gating.
// Reads auth from useAuth, fetches /api/profile?uid=... for the stored role,
// normalizes it with toRole(), and returns { role, isAdmin }. Non-obvious: role
// falls back to "user" on every failure path (no user, missing role, network
// error), and isAdmin() also weighs the account email — so callers must use the
// returned isAdmin rather than re-deriving admin from role alone.
"use client";
import { useEffect, useState } from "react";
import { useAuth } from "@/app/providers/AuthProvider";
import { isAdmin, toRole } from "@/lib/roles";
import type { Role } from "@/lib/types";

export function useRole(): { role: Role; isAdmin: boolean } {
  const { user } = useAuth();
  const [role, setRole] = useState<Role>("user");

  useEffect(() => {
    // Signed-out visitors are always plain "user": no fetch and no admin rights.
    if (!user) {
      setRole("user");
      return;
    }
    fetch(`/api/profile?uid=${encodeURIComponent(user.uid)}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((p) => {
        // Only accept a role from a successful profile response; else stay "user".
        if (p?.role) setRole(toRole(p.role));
        else setRole("user");
      })
      .catch(() => setRole("user"));
  }, [user]);

  const email = user?.email ?? null;
  // isAdmin folds in an email allowlist; never re-derive admin from role alone.
  return { role, isAdmin: isAdmin(role, email) };
}
