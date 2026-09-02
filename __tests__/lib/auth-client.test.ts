import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { login, logout } from "@/lib/auth-client";

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

describe("lib/auth-client", () => {
  beforeEach(() => {
    vi.stubGlobal("fetch", vi.fn());
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("login POSTs credentials to the login route and resolves on success", async () => {
    vi.mocked(fetch).mockResolvedValueOnce(jsonResponse({ ok: true }));

    await expect(login("owner@thebakersinn.com", "secret")).resolves.toBeUndefined();

    expect(fetch).toHaveBeenCalledWith(
      "/api/auth/login",
      expect.objectContaining({
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: "owner@thebakersinn.com", password: "secret" }),
      }),
    );
  });

  it("login throws an ApiError with the backend detail on failure", async () => {
    vi.mocked(fetch).mockResolvedValueOnce(
      jsonResponse({ detail: "Incorrect email or password" }, 401),
    );

    await expect(login("owner@thebakersinn.com", "wrong")).rejects.toMatchObject({
      status: 401,
      detail: "Incorrect email or password",
    });
  });

  it("login falls back to statusText when the error body isn't JSON", async () => {
    vi.mocked(fetch).mockResolvedValueOnce(
      new Response("oops", { status: 500, statusText: "Internal Server Error" }),
    );

    await expect(login("a@b.com", "x")).rejects.toMatchObject({
      status: 500,
      detail: "Internal Server Error",
    });
  });

  it("logout POSTs to the logout route", async () => {
    vi.mocked(fetch).mockResolvedValueOnce(jsonResponse({ ok: true }));

    await logout();

    expect(fetch).toHaveBeenCalledWith("/api/auth/logout", { method: "POST" });
  });
});
