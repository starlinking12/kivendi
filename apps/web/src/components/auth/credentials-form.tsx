"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { authClient } from "@/lib/auth-client";

type CredentialsFormProps = {
  mode: "sign-in" | "sign-up";
};

export function CredentialsForm({ mode }: CredentialsFormProps) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string>();
  const isSignUp = mode === "sign-up";

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(undefined);
    setPending(true);

    const data = new FormData(event.currentTarget);
    const email = String(data.get("email") ?? "");
    const password = String(data.get("password") ?? "");
    const name = String(data.get("name") ?? "");

    try {
      const result = isSignUp
        ? await authClient.signUp.email({ name, email, password })
        : await authClient.signIn.email({ email, password });

      if (result.error) {
        setError(
          isSignUp
            ? "We could not create the account. Check the details and try again."
            : "Sign in failed. Check your email and password and try again.",
        );
        return;
      }

      router.push(isSignUp ? "/login" : "/dashboard");
      router.refresh();
    } catch {
      setError("The service could not be reached. Try again.");
    } finally {
      setPending(false);
    }
  }

  return (
    <form className="auth-form" onSubmit={submit}>
      {isSignUp ? (
        <Input
          autoComplete="name"
          id="name"
          label="Your name"
          maxLength={100}
          name="name"
          required
        />
      ) : null}
      <Input
        autoComplete="email"
        id="email"
        inputMode="email"
        label="Email address"
        name="email"
        required
        type="email"
      />
      <Input
        autoComplete={isSignUp ? "new-password" : "current-password"}
        hint="Use at least 12 characters."
        id="password"
        label="Password"
        maxLength={128}
        minLength={12}
        name="password"
        required
        type="password"
      />
      {error ? (
        <p className="form-error" role="alert">
          {error}
        </p>
      ) : null}
      <Button aria-busy={pending} disabled={pending} type="submit">
        {pending
          ? "Please wait…"
          : isSignUp
            ? "Create account"
            : "Sign in"}
      </Button>
    </form>
  );
}
