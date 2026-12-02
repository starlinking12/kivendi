import Link from "next/link";

import { CredentialsForm } from "@/components/auth/credentials-form";

export default function SignUpPage() {
  return (
    <main className="auth-page">
      <section className="auth-card" aria-labelledby="signup-title">
        <h1 id="signup-title">Create your Kivendi account</h1>
        <p>Start with a secure account for your business operations.</p>
        <CredentialsForm mode="sign-up" />
        <p className="auth-switch">
          Already registered? <Link href="/login">Sign in</Link>
        </p>
      </section>
    </main>
  );
}
