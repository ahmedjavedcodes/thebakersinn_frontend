import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { POST } from "@/app/api/auth/login/route";
import { API_BASE_URL } from "@/lib/api";
import { ACCESS_TOKEN_COOKIE, REFRESH_TOKEN_COOKIE } from "@/lib/server/auth-cookies";

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

function jsonRequest(body: unknown): Request {
  return new Request("http://localhost:3000/api/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
}

describe("POST /api/auth/login", () => {
  beforeEach(() => {
    vi.stubGlobal("fetch", vi.fn());
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("returns 422 without calling the backend when email or password is missing", async () => {
    const res = await POST(jsonRequest({ email: "owner@thebakersinn.com" }));

    expect(res.status).toBe(422);
    expect(await res.json()).toEqual({ detail: "Email and password are required." });
    expect(fetch).not.toHaveBeenCalled();
  });

  it("forwards valid credentials to the backend login endpoint", async () => {
    vi.mocked(fetch).mockResolvedValueOnce(
      jsonResponse({ access_token: "a", refresh_token: "r", token_type: "bearer" }),
    );

    await POST(jsonRequest({ email: "owner@thebakersinn.com", password: "secret" }));

    expect(fetch).toHaveBeenCalledWith(
      `${API_BASE_URL}/api/v1/auth/login`,
      expect.objectContaining({
        method: "POST",
        body: JSON.stringify({ email: "owner@thebakersinn.com", password: "secret" }),
      }),
    );
  });

  it("sets httpOnly auth cookies and returns ok on a successful login", async () => {
    vi.mocked(fetch).mockResolvedValueOnce(
      jsonResponse({ access_token: "access-1", refresh_token: "refresh-1", token_type: "bearer" }),
    );

    const res = await POST(jsonRequest({ email: "owner@thebakersinn.com", password: "secret" }));

    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ ok: true });
    const setCookie = res.headers.get("set-cookie") ?? "";
    expect(setCookie).toContain(`${ACCESS_TOKEN_COOKIE}=access-1`);
    expect(setCookie).toContain(`${REFRESH_TOKEN_COOKIE}=refresh-1`);
    expect(setCookie.toLowerCase()).toContain("httponly");
  });

  it("passes through the backend's error status and detail on bad credentials", async () => {
    vi.mocked(fetch).mockResolvedValueOnce(
      jsonResponse({ detail: "Incorrect email or password" }, 401),
    );

    const res = await POST(jsonRequest({ email: "owner@thebakersinn.com", password: "wrong" }));

    expect(res.status).toBe(401);
    expect(await res.json()).toEqual({ detail: "Incorrect email or password" });
    expect(res.headers.get("set-cookie")).toBeNull();
  });
});
