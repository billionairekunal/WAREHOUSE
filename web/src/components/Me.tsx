"use client";
import { usePathname } from "next/navigation";
import { createContext, useContext, useEffect, useMemo, useState } from "react";
import type { Alert } from "@/lib/nav";

export type Me = {
  name: string | null; sub: string | null; initial: string; role: "tenant" | "owner" | "admin"; profileOk: boolean;
  alerts: Alert[]; pendingApprovals: number; saved: string[]; mine: string[];
};
/** me: null = signed out (also what the saved page shows first). loading: signed in, details on the way. */
const Ctx = createContext<{ me: Me | null; loading: boolean; setSaved: (id: string, on: boolean) => void }>({ me: null, loading: false, setSaved: () => {} });
export const useMe = () => useContext(Ctx);

/** The sign-in cookie as text, or "" when signed out. */
const session = () => document.cookie.split("; ").filter((c) => /^sb-.+-auth-token(\.\d+)?=./.test(c)).sort().join();

/**
 * Personal details for the public pages. Those pages are the same saved copy for everyone,
 * so the browser asks for the visitor's own details, and only when there is a sign-in cookie.
 */
export function MeProvider({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  const onboarding = path.endsWith("/onboarding"); // finishing the profile changes role and name without a new sign-in
  const [key, setKey] = useState("");
  const [state, setState] = useState<{ key: string; me: Me | null }>({ key: "", me: null });

  // eslint-disable-next-line react-hooks/set-state-in-effect -- cookies can only be read in the browser
  useEffect(() => { const s = session(); setKey(s && `${s}|${onboarding}`); }, [path, onboarding]);
  useEffect(() => {
    if (!key) return;
    let stop = false;
    fetch("/api/me").then((r) => (r.ok ? r.json() : null)).catch(() => null)
      .then((me: Me | null) => { if (!stop) setState({ key, me }); });
    return () => { stop = true; };
  }, [key]);

  const value = useMemo(() => ({
    me: key ? state.me : null,
    loading: !!key && state.key !== key && !state.me,
    setSaved: (id: string, on: boolean) => setState((s) => s.me ? { ...s, me: { ...s.me, saved: on ? [...s.me.saved, id] : s.me.saved.filter((x) => x !== id) } } : s),
  }), [key, state]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
