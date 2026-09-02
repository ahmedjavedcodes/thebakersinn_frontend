import { afterEach, describe, expect, it, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { CategoryManager } from "@/components/admin/CategoryManager";
import { ApiError } from "@/lib/api";
import * as adminApi from "@/lib/admin-api";
import { makeCategory } from "../../test-utils/fixtures";

afterEach(() => {
  vi.restoreAllMocks();
});

describe("CategoryManager", () => {
  it("renders the initial categories sorted by display_order", () => {
    const categories = [
      makeCategory({ id: 1, name: "Pastries", display_order: 1 }),
      makeCategory({ id: 2, name: "Cakes", display_order: 0 }),
    ];
    render(<CategoryManager initialCategories={categories} />);

    const names = screen.getAllByText(/Pastries|Cakes/).map((el) => el.textContent);
    expect(names).toEqual(["Cakes", "Pastries"]);
  });

  it("shows an empty state when there are no categories", () => {
    render(<CategoryManager initialCategories={[]} />);
    expect(screen.getByText("No categories yet.")).toBeInTheDocument();
  });

  it("creates a new category once a name and icon are provided", async () => {
    vi.spyOn(adminApi, "uploadImage").mockResolvedValue({ url: "/icons/new.png" });
    const created = makeCategory({ id: 9, name: "Brownies", icon_url: "/icons/new.png" });
    const createSpy = vi.spyOn(adminApi, "createCategory").mockResolvedValue(created);
    const user = userEvent.setup();

    render(<CategoryManager initialCategories={[]} />);

    const createButton = screen.getByRole("button", { name: "Create category" });
    expect(createButton).toBeDisabled();

    await user.type(screen.getByPlaceholderText("Category name"), "Brownies");
    const file = new File(["bytes"], "icon.png", { type: "image/png" });
    await user.upload(screen.getByLabelText("New category icon"), file);

    await waitFor(() => expect(createButton).toBeEnabled());
    await user.click(createButton);

    expect(createSpy).toHaveBeenCalledWith({
      name: "Brownies",
      description: null,
      icon_url: "/icons/new.png",
    });
    expect(await screen.findByText("Brownies")).toBeInTheDocument();
  });

  it("shows the backend's error message when creating a category fails", async () => {
    vi.spyOn(adminApi, "uploadImage").mockResolvedValue({ url: "/icons/new.png" });
    vi.spyOn(adminApi, "createCategory").mockRejectedValue(
      new ApiError(409, "A category named \"Cakes\" already exists."),
    );
    const user = userEvent.setup();

    render(<CategoryManager initialCategories={[]} />);

    await user.type(screen.getByPlaceholderText("Category name"), "Cakes");
    await user.upload(
      screen.getByLabelText("New category icon"),
      new File(["bytes"], "icon.png", { type: "image/png" }),
    );
    await user.click(await screen.findByRole("button", { name: "Create category" }));

    expect(
      await screen.findByText('A category named "Cakes" already exists.'),
    ).toBeInTheDocument();
  });

  it("edits a category's name and saves the change", async () => {
    const category = makeCategory({ id: 1, name: "Cakes" });
    const updated = { ...category, name: "Signature Cakes" };
    const updateSpy = vi.spyOn(adminApi, "updateCategory").mockResolvedValue(updated);
    const user = userEvent.setup();

    render(<CategoryManager initialCategories={[category]} />);

    await user.click(screen.getByRole("button", { name: "Edit" }));
    const nameInput = screen.getByDisplayValue("Cakes");
    await user.clear(nameInput);
    await user.type(nameInput, "Signature Cakes");
    await user.click(screen.getByRole("button", { name: "Save" }));

    expect(updateSpy).toHaveBeenCalledWith(
      1,
      expect.objectContaining({ name: "Signature Cakes" }),
    );
    expect(await screen.findByText("Signature Cakes")).toBeInTheDocument();
  });

  it("deletes a category after the user confirms", async () => {
    const category = makeCategory({ id: 1, name: "Cakes" });
    const deleteSpy = vi.spyOn(adminApi, "deleteCategory").mockResolvedValue(undefined);
    vi.spyOn(window, "confirm").mockReturnValue(true);
    const user = userEvent.setup();

    render(<CategoryManager initialCategories={[category]} />);

    await user.click(screen.getByRole("button", { name: "Edit" }));
    await user.click(screen.getByRole("button", { name: "Delete" }));

    expect(deleteSpy).toHaveBeenCalledWith(1);
    await waitFor(() => expect(screen.queryByText("Cakes")).not.toBeInTheDocument());
  });

  it("does not delete when the user cancels the confirmation", async () => {
    const category = makeCategory({ id: 1, name: "Cakes" });
    const deleteSpy = vi.spyOn(adminApi, "deleteCategory");
    vi.spyOn(window, "confirm").mockReturnValue(false);
    const user = userEvent.setup();

    render(<CategoryManager initialCategories={[category]} />);

    await user.click(screen.getByRole("button", { name: "Edit" }));
    await user.click(screen.getByRole("button", { name: "Delete" }));

    expect(deleteSpy).not.toHaveBeenCalled();
    expect(screen.getByDisplayValue("Cakes")).toBeInTheDocument();
  });

  it("surfaces the backend's 409 conflict message when deleting a non-empty category", async () => {
    const category = makeCategory({ id: 1, name: "Cakes" });
    vi.spyOn(adminApi, "deleteCategory").mockRejectedValue(
      new ApiError(409, "This category has 3 product(s); move or delete them first."),
    );
    vi.spyOn(window, "confirm").mockReturnValue(true);
    const user = userEvent.setup();

    render(<CategoryManager initialCategories={[category]} />);

    await user.click(screen.getByRole("button", { name: "Edit" }));
    await user.click(screen.getByRole("button", { name: "Delete" }));

    expect(
      await screen.findByText("This category has 3 product(s); move or delete them first."),
    ).toBeInTheDocument();
  });

  it("moves a category up/down and persists the new order", async () => {
    const categories = [
      makeCategory({ id: 1, name: "Cakes", display_order: 0 }),
      makeCategory({ id: 2, name: "Pastries", display_order: 1 }),
    ];
    const reorderSpy = vi.spyOn(adminApi, "reorderCategories").mockResolvedValue(undefined);
    const user = userEvent.setup();

    render(<CategoryManager initialCategories={categories} />);

    await user.click(screen.getAllByRole("button", { name: "Move down" })[0]);

    expect(reorderSpy).toHaveBeenCalledWith([
      { id: 2, display_order: 0 },
      { id: 1, display_order: 1 },
    ]);

    const rows = screen.getAllByText(/Cakes|Pastries/, { selector: "p" });
    expect(rows.map((r) => r.textContent)).toEqual(["Pastries", "Cakes"]);
  });

  it("shows an error if persisting the new order fails, while keeping the optimistic order", async () => {
    const categories = [
      makeCategory({ id: 1, name: "Cakes", display_order: 0 }),
      makeCategory({ id: 2, name: "Pastries", display_order: 1 }),
    ];
    vi.spyOn(adminApi, "reorderCategories").mockRejectedValue(
      new ApiError(500, "Could not save order."),
    );
    const user = userEvent.setup();

    render(<CategoryManager initialCategories={categories} />);

    await user.click(screen.getAllByRole("button", { name: "Move down" })[0]);

    expect(await screen.findByText("Could not save order.")).toBeInTheDocument();
  });
});
