import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export function GET(): NextResponse {
  return NextResponse.json(
    { status: "ok", service: "kivendi-web" },
    { headers: { "Cache-Control": "no-store" } },
  );
}
