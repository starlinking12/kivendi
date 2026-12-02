import Link from "next/link";

import { CredentialsForm } from "@/components/auth/credentials-form";

export default function LoginPage() {
  return (
    <main className="auth-page">
      <section className="auth-card" aria-labelledby="login-title">
        <h1 id="login-title">Sign in to Kivendi</h1>
        <p>Access your account with your email and password.</p>
        <CredentialsForm mode="sign-in" />
        <p className="auth-switch">
          Need an account? <Link href="/signup">Create one</Link>
        </p>
      </section>
    </main>
  );
}
