import { Metadata } from "next"
import { ShieldCheck } from "lucide-react"

import { AdminLoginForm } from "./AdminLoginForm"

export const metadata: Metadata = {
  title: "Admin Login | AIFreshWire",
  robots: {
    index: false,
    follow: false,
  },
}

export default function AdminLoginPage() {
  return (
    <main className="container mx-auto flex min-h-[70vh] max-w-xl items-center px-4 py-16 md:px-8">
      <section className="glass-panel-elevated w-full rounded-lg p-6 sm:p-8">
        <div className="inline-flex h-12 w-12 items-center justify-center rounded-lg border border-signal-cyan/30 bg-signal-cyan/10 text-signal-cyan">
          <ShieldCheck className="h-6 w-6" />
        </div>
        <p className="mt-6 text-xs font-bold uppercase tracking-[0.22em] text-signal-cyan">AIFreshWire Admin</p>
        <h1 className="mt-3 text-3xl font-bold text-foreground">Sign in with Supabase Auth</h1>
        <p className="mt-3 text-sm leading-6 text-foreground-secondary">
          This area is restricted to the verified AIFreshWire admin account. Subscriber data and source diagnostics stay server-protected.
        </p>
        <AdminLoginForm />
      </section>
    </main>
  )
}
