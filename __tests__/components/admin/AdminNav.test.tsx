import { afterEach, describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { AdminNav } from "@/components/admin/AdminNav";
import * as authClient from "@/lib/auth-client";

const replace = vi.fn();
const refresh = vi.fn();

vi.mock("next/navigation", () => ({
  usePathname: () => "/admin/categories",
  useRouter: () => ({ replace, refresh }),
}));

afterEach(() => {
  vi.restoreAllMocks();
  replace.mockClear();
  refresh.mockClear();
});

describe("AdminNav", () => {
  it("highlights the link matching the current path", () => {
    render(<AdminNav />);
    expect(screen.getByRole("link", { name: "Categories" })).toHaveClass("text-primary");
    expect(screen.getByRole("link", { name: "Dashboard" })).not.toHaveClass("text-primary");
  });

  it("logs out and redirects to the login page", async () => {
    const logoutSpy = vi.spyOn(authClient, "logout").mockResolvedValue(undefined);
    const user = userEvent.setup();
    render(<AdminNav />);

    await user.click(screen.getByRole("button", { name: "Log out" }));

    expect(logoutSpy).toHaveBeenCalled();
    expect(replace).toHaveBeenCalledWith("/admin/login");
    expect(refresh).toHaveBeenCalled();
  });
});
