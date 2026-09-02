import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { API_BASE_URL } from "@/lib/api";
import {
  ACCESS_TOKEN_COOKIE,
  REFRESH_TOKEN_COOKIE,
  setAuthCookies,
  clearAuthCookies,
} from "@/lib/server/auth-cookies";
import type { TokenPair } from "@/types/api";

async function refreshTokens(refreshToken: string): Promise<TokenPair | null> {
  const res = await fetch(`${API_BASE_URL}/api/v1/auth/refresh`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ refresh_token: refreshToken }),
  });
  if (!res.ok) return null;
  return (await res.json()) as TokenPair;
}

function targetUrl(path: string[], search: string) {
  return `${API_BASE_URL}/api/v1/admin/${path.join("/")}${search}`;
}

async function callBackend(
  request: NextRequest,
  path: string[],
  accessToken: string,
  bodyBuffer: ArrayBuffer | undefined,
): Promise<Response> {
  const headers = new Headers();
  const contentType = request.headers.get("content-type");
  if (contentType) headers.set("content-type", contentType);
  headers.set("Authorization", `Bearer ${accessToken}`);
  headers.set("Accept", "application/json");

  return fetch(targetUrl(path, request.nextUrl.search), {
    method: request.method,
    headers,
    body: bodyBuffer,
  });
}

function passthroughHeaders(res: Response): HeadersInit {
  const headers = new Headers();
  const contentType = res.headers.get("content-type");
  if (contentType) headers.set("content-type", contentType);
  return headers;
}

async function handle(
  request: NextRequest,
  { params }: { params: Promise<{ path: string[] }> },
): Promise<NextResponse> {
  const { path } = await params;
  const cookieStore = await cookies();
  const accessToken = cookieStore.get(ACCESS_TOKEN_COOKIE)?.value;
  const refreshToken = cookieStore.get(REFRESH_TOKEN_COOKIE)?.value;

  if (!accessToken && !refreshToken) {
    return NextResponse.json({ detail: "Not authenticated." }, { status: 401 });
  }

  const bodyBuffer = ["GET", "HEAD", "DELETE"].includes(request.method)
    ? undefined
    : await request.arrayBuffer();

  let backendRes = accessToken
    ? await callBackend(request, path, accessToken, bodyBuffer)
    : null;

  if ((!backendRes || backendRes.status === 401) && refreshToken) {
    const newTokens = await refreshTokens(refreshToken);
    if (!newTokens) {
      const res = NextResponse.json(
        { detail: "Session expired. Please log in again." },
        { status: 401 },
      );
      clearAuthCookies(res);
      return res;
    }

    backendRes = await callBackend(request, path, newTokens.access_token, bodyBuffer);
    const body = backendRes.status === 204 ? null : await backendRes.text();
    const res = new NextResponse(body, {
      status: backendRes.status,
      headers: passthroughHeaders(backendRes),
    });
    setAuthCookies(res, newTokens);
    return res;
  }

  if (!backendRes) {
    return NextResponse.json({ detail: "Not authenticated." }, { status: 401 });
  }

  const body = backendRes.status === 204 ? null : await backendRes.text();
  return new NextResponse(body, {
    status: backendRes.status,
    headers: passthroughHeaders(backendRes),
  });
}

export {
  handle as GET,
  handle as POST,
  handle as PATCH,
  handle as DELETE,
};
