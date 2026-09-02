import { afterEach, describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import AdminLoginPage from "@/app/admin/login/page";
import { ApiError } from "@/lib/api";
import * as authClient from "@/lib/auth-client";

const replace = vi.fn();
const refresh = vi.fn();

vi.mock("next/navigation", () => ({
  useRouter: () => ({ replace, refresh }),
}));

afterEach(() => {
  vi.restoreAllMocks();
  replace.mockClear();
  refresh.mockClear();
});

describe("AdminLoginPage", () => {
  it("submits the entered credentials and redirects to /admin on success", async () => {
    const loginSpy = vi.spyOn(authClient, "login").mockResolvedValue(undefined);
    const user = userEvent.setup();
    render(<AdminLoginPage />);

    await user.type(screen.getByLabelText("Email"), "owner@thebakersinn.com");
    await user.type(screen.getByLabelText("Password"), "secret123");
    await user.click(screen.getByRole("button", { name: "Sign in" }));

    expect(loginSpy).toHaveBeenCalledWith("owner@thebakersinn.com", "secret123");
    expect(replace).toHaveBeenCalledWith("/admin");
    expect(refresh).toHaveBeenCalled();
  });

  it("shows the backend's error detail and does not redirect on failure", async () => {
    vi.spyOn(authClient, "login").mockRejectedValue(
      new ApiError(401, "Incorrect email or password"),
    );
    const user = userEvent.setup();
    render(<AdminLoginPage />);

    await user.type(screen.getByLabelText("Email"), "owner@thebakersinn.com");
    await user.type(screen.getByLabelText("Password"), "wrong");
    await user.click(screen.getByRole("button", { name: "Sign in" }));

    expect(await screen.findByText("Incorrect email or password")).toBeInTheDocument();
    expect(replace).not.toHaveBeenCalled();
  });

  it("shows a generic error message for a non-ApiError failure", async () => {
    vi.spyOn(authClient, "login").mockRejectedValue(new Error("network down"));
    const user = userEvent.setup();
    render(<AdminLoginPage />);

    await user.type(screen.getByLabelText("Email"), "owner@thebakersinn.com");
    await user.type(screen.getByLabelText("Password"), "wrong");
    await user.click(screen.getByRole("button", { name: "Sign in" }));

    expect(
      await screen.findByText("Login failed. Check your credentials and try again."),
    ).toBeInTheDocument();
  });
});
