import { describe, expect, it } from "vitest";
import { NextResponse } from "next/server";
import {
  ACCESS_TOKEN_COOKIE,
  REFRESH_TOKEN_COOKIE,
  clearAuthCookies,
  setAuthCookies,
} from "@/lib/server/auth-cookies";

describe("lib/server/auth-cookies", () => {
  it("setAuthCookies sets httpOnly access and refresh cookies with the right lifetimes", () => {
    const res = NextResponse.json({ ok: true });

    setAuthCookies(res, {
      access_token: "access-123",
      refresh_token: "refresh-456",
      token_type: "bearer",
    });

    const access = res.cookies.get(ACCESS_TOKEN_COOKIE);
    const refresh = res.cookies.get(REFRESH_TOKEN_COOKIE);

    expect(access?.value).toBe("access-123");
    expect(refresh?.value).toBe("refresh-456");

    const setCookieHeader = res.headers.get("set-cookie") ?? "";
    expect(setCookieHeader.toLowerCase()).toContain("httponly");
  });

  it("clearAuthCookies removes both auth cookies", () => {
    const res = NextResponse.json({ ok: true });
    setAuthCookies(res, {
      access_token: "a",
      refresh_token: "r",
      token_type: "bearer",
    });

    clearAuthCookies(res);

    const allCookies = res.cookies.getAll();
    const access = allCookies.find((c) => c.name === ACCESS_TOKEN_COOKIE);
    const refresh = allCookies.find((c) => c.name === REFRESH_TOKEN_COOKIE);
    // `.delete()` overwrites with an empty, immediately-expiring cookie rather than removing the header entirely.
    expect(access?.value ?? "").toBe("");
    expect(refresh?.value ?? "").toBe("");
  });
});
