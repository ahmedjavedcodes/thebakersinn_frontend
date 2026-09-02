import type { NextResponse } from "next/server";
import type { TokenPair } from "@/types/api";

export const ACCESS_TOKEN_COOKIE = "bi_access_token";
export const REFRESH_TOKEN_COOKIE = "bi_refresh_token";

const isProd = process.env.NODE_ENV === "production";

export function setAuthCookies(res: NextResponse, tokens: TokenPair): void {
  res.cookies.set(ACCESS_TOKEN_COOKIE, tokens.access_token, {
    httpOnly: true,
    secure: isProd,
    sameSite: "lax",
    path: "/",
    maxAge: 30 * 60, // mirrors backend ACCESS_TOKEN_EXPIRE_MINUTES
  });
  res.cookies.set(REFRESH_TOKEN_COOKIE, tokens.refresh_token, {
    httpOnly: true,
    secure: isProd,
    sameSite: "lax",
    path: "/",
    maxAge: 7 * 24 * 60 * 60, // mirrors backend REFRESH_TOKEN_EXPIRE_DAYS
  });
}

export function clearAuthCookies(res: NextResponse): void {
  res.cookies.delete(ACCESS_TOKEN_COOKIE);
  res.cookies.delete(REFRESH_TOKEN_COOKIE);
}
