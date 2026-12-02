import { afterAll, beforeEach, describe, expect, it } from "vitest";
import postgres from "postgres";

import { auth } from "../src/lib/auth";

const migrationDatabaseUrl = process.env.MIGRATION_DATABASE_URL;
if (!migrationDatabaseUrl) {
  throw new Error("MIGRATION_DATABASE_URL is required for authentication tests");
}

const migrator = postgres(migrationDatabaseUrl, { max: 1 });
const configuredOrigin = process.env.BETTER_AUTH_URL ?? "http://localhost:3100";
const origin = configuredOrigin.replace(/\/$/, "");
const baseUrl = `${origin}/api/auth`;
const email = "owner@example.test";
const password = "a-long-local-password";

function authRequest(
  path: string,
  body: unknown,
  requestOrigin: string | null = origin,
  cookie?: string,
): Request {
  const headers = new Headers({ "content-type": "application/json" });
  if (requestOrigin) headers.set("origin", requestOrigin);
  if (cookie) headers.set("cookie", cookie);

  return new Request(`${baseUrl}${path}`, {
    method: "POST",
    headers,
    body: JSON.stringify(body),
  });
}

async function signUp(requestOrigin: string | null = origin): Promise<Response> {
  return auth.handler(
    authRequest(
      "/sign-up/email",
      { name: "Shop Owner", email, password },
      requestOrigin,
    ),
  );
}

async function signIn(
  candidatePassword = password,
  requestOrigin: string | null = origin,
): Promise<Response> {
  return auth.handler(
    authRequest("/sign-in/email", { email, password: candidatePassword }, requestOrigin),
  );
}

function sessionCookie(response: Response): string {
  const setCookie = response.headers.get("set-cookie") ?? "";
  return setCookie.split(";")[0] ?? "";
}

describe("email/password authentication", () => {
  beforeEach(async () => {
    await migrator`truncate table memberships, businesses, users cascade`;
  });

  afterAll(async () => {
    await migrator.end();
  });

  it("signs up without creating a session and keeps duplicate responses indistinguishable", async () => {
    const first = await signUp();
    expect(first.status).toBe(200);
    expect(first.headers.get("set-cookie") ?? "").not.toContain("session_token");

    const duplicate = await signUp();
    expect(duplicate.status).toBe(first.status);
    expect(duplicate.headers.get("set-cookie") ?? "").not.toContain("session_token");
    expect(await duplicate.json()).toMatchObject({
      token: null,
      user: { email, name: "Shop Owner", emailVerified: false },
    });
  });

  it("rejects short passwords and hostile origins", async () => {
    const short = await auth.handler(
      authRequest("/sign-up/email", {
        name: "Shop Owner",
        email: "short@example.test",
        password: "short",
      }),
    );
    expect(short.status).toBe(400);

    await signUp();
    const hostile = await signIn(password, "https://attacker.example");
    expect(hostile.status).toBe(403);
  });

  it("signs in with an HttpOnly cookie, returns a session, and signs out", async () => {
    await signUp();
    const response = await signIn();
    expect(response.status).toBe(200);

    const setCookie = response.headers.get("set-cookie") ?? "";
    expect(setCookie).toContain("session_token");
    expect(setCookie).toContain("HttpOnly");
    expect(setCookie).toMatch(/SameSite=Lax/i);

    const cookie = sessionCookie(response);
    const session = await auth.handler(
      new Request(`${baseUrl}/get-session`, { headers: { cookie } }),
    );
    expect(session.status).toBe(200);
    expect(await session.json()).toMatchObject({ user: { email } });

    const signOut = await auth.handler(authRequest("/sign-out", {}, origin, cookie));
    expect(signOut.status).toBe(200);

    const ended = await auth.handler(
      new Request(`${baseUrl}/get-session`, { headers: { cookie } }),
    );
    expect(await ended.json()).toBeNull();
  });

  it("rejects an incorrect password without creating a session", async () => {
    await signUp();
    const response = await signIn("definitely-wrong-password");
    expect([400, 401]).toContain(response.status);
    expect(response.headers.get("set-cookie") ?? "").not.toContain("session_token");
  });

  it("rate limits repeated sign-in attempts", async () => {
    await signUp();
    let lastStatus = 0;
    for (let attempt = 0; attempt < 6; attempt += 1) {
      const response = await signIn("definitely-wrong-password");
      lastStatus = response.status;
    }
    expect(lastStatus).toBe(429);
  });
});
