import type { Metadata } from "next";
import { AuthShell } from "../login/AuthShell";
import { AdminLoginForm } from "./AdminLoginForm";

export const metadata: Metadata = { title: "Admin sign in", robots: { index: false } };

export default function AdminLoginPage() {
  return (
    <AuthShell title="Admin" accent="sign in" sub="For the Urja Logistics team only.">
      <AdminLoginForm />
    </AuthShell>
  );
}
