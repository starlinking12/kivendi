"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { authClient } from "@/lib/auth-client";

export function SignOutButton() {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState(false);

  async function signOut() {
    setPending(true);
    setError(false);

    try {
      const result = await authClient.signOut();
      if (result.error) {
        setError(true);
        return;
      }

      router.push("/login");
      router.refresh();
    } catch {
      setError(true);
    } finally {
      setPending(false);
    }
  }

  return (
    <span className="signout-control">
      <Button
        aria-busy={pending}
        className="topbar__action"
        disabled={pending}
        onClick={signOut}
        variant="quiet"
      >
        {pending ? "Signing out…" : "Sign out"}
      </Button>
      {error ? (
        <span className="topbar__error" role="alert">
          Sign-out failed
        </span>
      ) : null}
    </span>
  );
}
