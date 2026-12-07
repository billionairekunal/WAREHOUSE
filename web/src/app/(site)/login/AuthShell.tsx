import { SunMark } from "@/components/Logo";

/** Sign in / sign up: one simple centred card. */
export function AuthShell({ title, accent, sub, children }: { title: string; accent: string; sub: string; children: React.ReactNode }) {
  return (
    <main className="mx-auto max-w-xl px-4 pb-28 pt-8 lg:pb-12">
      <div className="rounded-2xl border border-line bg-white p-6 sm:p-9">
        <SunMark className="mb-5 h-11 w-auto text-sky" />
        <h1 className="text-2xl">{title} {accent}</h1>
        <p className="mb-6 mt-1.5 text-muted">{sub}</p>
        {children}
      </div>
    </main>
  );
}
