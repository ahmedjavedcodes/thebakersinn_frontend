import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";
import { cookies } from "next/headers";
import { GET, POST, DELETE } from "@/app/api/admin/[...path]/route";
import { API_BASE_URL } from "@/lib/api";
import { ACCESS_TOKEN_COOKIE, REFRESH_TOKEN_COOKIE } from "@/lib/server/auth-cookies";

vi.mock("next/headers", () => ({
  cookies: vi.fn(),
}));

function mockCookieStore(values: Record<string, string | undefined>) {
  vi.mocked(cookies).mockResolvedValue({
    get: (name: string) => (values[name] !== undefined ? { value: values[name] } : undefined),
  } as never);
}

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

function callHandler(
  handler: typeof GET,
  path: string[],
  init?: { method?: string; headers?: HeadersInit; body?: BodyInit; search?: string },
) {
  const { search, ...rest } = init ?? {};
  const url = `http://localhost:3000/api/admin/${path.join("/")}${search ?? ""}`;
  const request = new NextRequest(url, rest);
  return handler(request, { params: Promise.resolve({ path }) });
}

describe("app/api/admin/[...path] proxy", () => {
  beforeEach(() => {
    vi.stubGlobal("fetch", vi.fn());
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.mocked(cookies).mockReset();
  });

  it("returns 401 without calling the backend when there are no auth cookies at all", async () => {
    mockCookieStore({});

    const res = await callHandler(GET, ["categories"]);

    expect(res.status).toBe(401);
    expect(await res.json()).toEqual({ detail: "Not authenticated." });
    expect(fetch).not.toHaveBeenCalled();
  });

  it("forwards an authenticated GET to the backend with a Bearer token and passes through the response", async () => {
    mockCookieStore({ [ACCESS_TOKEN_COOKIE]: "valid-token" });
    vi.mocked(fetch).mockResolvedValueOnce(jsonResponse([{ id: 1, name: "Cakes" }]));

    const res = await callHandler(GET, ["categories"]);

    expect(fetch).toHaveBeenCalledTimes(1);
    const [url, init] = vi.mocked(fetch).mock.calls[0];
    expect(url).toBe(`${API_BASE_URL}/api/v1/admin/categories`);
    expect((init?.headers as Headers).get("Authorization")).toBe("Bearer valid-token");
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual([{ id: 1, name: "Cakes" }]);
  });

  it("forwards the query string and request body for a POST", async () => {
    mockCookieStore({ [ACCESS_TOKEN_COOKIE]: "valid-token" });
    vi.mocked(fetch).mockResolvedValueOnce(jsonResponse({ id: 1 }, 201));

    await callHandler(POST, ["products"], {
      method: "POST",
      search: "?category_slug=cakes",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ name: "Cake" }),
    });

    const [url, init] = vi.mocked(fetch).mock.calls[0];
    expect(url).toBe(`${API_BASE_URL}/api/v1/admin/products?category_slug=cakes`);
    expect(init?.method).toBe("POST");
    expect(new TextDecoder().decode(init?.body as ArrayBuffer)).toBe(
      JSON.stringify({ name: "Cake" }),
    );
  });

  it("sends no body for a DELETE request", async () => {
    mockCookieStore({ [ACCESS_TOKEN_COOKIE]: "valid-token" });
    vi.mocked(fetch).mockResolvedValueOnce(new Response(null, { status: 204 }));

    await callHandler(DELETE, ["products", "1"], { method: "DELETE" });

    const [, init] = vi.mocked(fetch).mock.calls[0];
    expect(init?.body).toBeUndefined();
  });

  it("auto-refreshes on a 401 and retries the request with the new access token", async () => {
    mockCookieStore({
      [ACCESS_TOKEN_COOKIE]: "expired-token",
      [REFRESH_TOKEN_COOKIE]: "valid-refresh",
    });
    vi.mocked(fetch)
      .mockResolvedValueOnce(jsonResponse({ detail: "Not authenticated" }, 401)) // first attempt, expired
      .mockResolvedValueOnce(
        jsonResponse({ access_token: "new-access", refresh_token: "new-refresh", token_type: "bearer" }),
      ) // refresh call
      .mockResolvedValueOnce(jsonResponse([{ id: 1, name: "Cakes" }])); // retried request

    const res = await callHandler(GET, ["categories"]);

    expect(fetch).toHaveBeenCalledTimes(3);
    const refreshCall = vi.mocked(fetch).mock.calls[1];
    expect(refreshCall[0]).toBe(`${API_BASE_URL}/api/v1/auth/refresh`);
    const retryCall = vi.mocked(fetch).mock.calls[2];
    expect((retryCall[1]?.headers as Headers).get("Authorization")).toBe("Bearer new-access");

    expect(res.status).toBe(200);
    expect(await res.json()).toEqual([{ id: 1, name: "Cakes" }]);
    const setCookie = res.headers.get("set-cookie") ?? "";
    expect(setCookie).toContain("new-access");
  });

  it("clears cookies and returns 401 when the refresh token is also invalid", async () => {
    mockCookieStore({
      [ACCESS_TOKEN_COOKIE]: "expired-token",
      [REFRESH_TOKEN_COOKIE]: "expired-refresh",
    });
    vi.mocked(fetch)
      .mockResolvedValueOnce(jsonResponse({ detail: "Not authenticated" }, 401))
      .mockResolvedValueOnce(jsonResponse({ detail: "Invalid refresh token" }, 401));

    const res = await callHandler(GET, ["categories"]);

    expect(res.status).toBe(401);
    expect(await res.json()).toEqual({ detail: "Session expired. Please log in again." });
    const setCookie = res.headers.get("set-cookie") ?? "";
    expect(setCookie.toLowerCase()).toContain(`${ACCESS_TOKEN_COOKIE}=;`.toLowerCase());
  });

  it("attempts a refresh immediately when there's a refresh token but no access token", async () => {
    mockCookieStore({ [REFRESH_TOKEN_COOKIE]: "valid-refresh" });
    vi.mocked(fetch)
      .mockResolvedValueOnce(
        jsonResponse({ access_token: "new-access", refresh_token: "new-refresh", token_type: "bearer" }),
      )
      .mockResolvedValueOnce(jsonResponse([]));

    const res = await callHandler(GET, ["categories"]);

    expect(fetch).toHaveBeenCalledTimes(2);
    expect(vi.mocked(fetch).mock.calls[0][0]).toBe(`${API_BASE_URL}/api/v1/auth/refresh`);
    expect(res.status).toBe(200);
  });
});
