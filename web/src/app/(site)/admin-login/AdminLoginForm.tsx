"use client";
import { useActionState, useState } from "react";
import { ArrowRight, Eye, EyeOff } from "lucide-react";
import { signIn } from "@/app/actions";

export function AdminLoginForm() {
  const [state, action, pending] = useActionState(signIn, null);
  const [show, setShow] = useState(false);
  const [user, setUser] = useState(""); // kept after a wrong password (form actions reset plain inputs)
  return (
    <form action={action} className="space-y-4">
      <input type="hidden" name="next" value="/admin" />
      <label className="block"><span className="label">Username</span>
        <input name="email" value={user} onChange={(e) => setUser(e.target.value)} required autoComplete="username" autoCapitalize="none" spellCheck={false} className="field" placeholder="e.g. kunalm" /></label>
      <label className="block"><span className="label">Password</span>
        <span className="relative block">
          <input name="password" type={show ? "text" : "password"} required autoComplete="current-password" className="field pr-12" placeholder="••••••••" />
          <button type="button" onClick={() => setShow(!show)} aria-label={show ? "Hide password" : "Show password"} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted">
            {show ? <EyeOff className="size-5" /> : <Eye className="size-5" />}
          </button>
        </span>
      </label>
      {state && !state.ok && <p role="alert" className="rounded-2xl bg-danger/10 px-4 py-3 text-sm font-semibold text-danger">{state.error === "Invalid login credentials" ? "Wrong username or password." : state.error}</p>}
      <button disabled={pending} className="btn btn-primary btn-arrow w-full !justify-between !py-2 !pl-6 text-base">
        {pending ? "Signing in…" : "Sign in"}
        <span className="bubble"><ArrowRight className="size-4" /></span>
      </button>
    </form>
  );
}
