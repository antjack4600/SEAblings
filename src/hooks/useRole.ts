"use client";
import { useEffect, useState } from "react";
import { useAuth } from "@/app/providers/AuthProvider";
import { isAdmin, toRole } from "@/lib/roles";
import type { Role } from "@/lib/types";

export function useRole(): { role: Role; isAdmin: boolean } {
  const { user } = useAuth();
  const [role, setRole] = useState<Role>("user");

  useEffect(() => {
    if (!user) {
      setRole("user");
      return;
    }
    fetch(`/api/profile?uid=${encodeURIComponent(user.uid)}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((p) => {
        if (p?.role) setRole(toRole(p.role));
        else setRole("user");
      })
      .catch(() => setRole("user"));
  }, [user]);

  const email = user?.email ?? null;
  return { role, isAdmin: isAdmin(role, email) };
}
