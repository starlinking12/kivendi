import { headers } from "next/headers";
import { redirect } from "next/navigation";

import { SignOutButton } from "@/components/auth/sign-out-button";
import { auth } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    redirect("/login");
  }

  return (
    <>
      <header className="topbar">
        <div className="container topbar__inner">
          <span className="wordmark">Kivendi</span>
          <SignOutButton />
        </div>
      </header>
      <main className="container dashboard-content">
        <h1>Welcome, {session.user.name}</h1>
        <p>
          Your account is signed in. Business onboarding is the next milestone.
        </p>
      </main>
    </>
  );
}
