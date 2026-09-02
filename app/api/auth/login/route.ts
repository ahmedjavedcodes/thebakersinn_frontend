import { NextResponse } from "next/server";
import { API_BASE_URL } from "@/lib/api";
import { setAuthCookies } from "@/lib/server/auth-cookies";
import type { TokenPair } from "@/types/api";

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  if (!body?.email || !body?.password) {
    return NextResponse.json(
      { detail: "Email and password are required." },
      { status: 422 },
    );
  }

  const backendRes = await fetch(`${API_BASE_URL}/api/v1/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: body.email, password: body.password }),
  });

  if (!backendRes.ok) {
    const detail = await backendRes
      .json()
      .catch(() => ({ detail: backendRes.statusText }));
    return NextResponse.json(detail, { status: backendRes.status });
  }

  const tokens = (await backendRes.json()) as TokenPair;
  const res = NextResponse.json({ ok: true });
  setAuthCookies(res, tokens);
  return res;
}
