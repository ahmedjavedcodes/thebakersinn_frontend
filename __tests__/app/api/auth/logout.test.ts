import { describe, expect, it } from "vitest";
import { POST } from "@/app/api/auth/logout/route";
import { ACCESS_TOKEN_COOKIE, REFRESH_TOKEN_COOKIE } from "@/lib/server/auth-cookies";

describe("POST /api/auth/logout", () => {
  it("clears both auth cookies and returns ok", async () => {
    const res = await POST();

    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ ok: true });

    const setCookie = res.headers.get("set-cookie") ?? "";
    expect(setCookie).toContain(`${ACCESS_TOKEN_COOKIE}=;`);
    expect(setCookie).toContain(`${REFRESH_TOKEN_COOKIE}=;`);
  });
});
