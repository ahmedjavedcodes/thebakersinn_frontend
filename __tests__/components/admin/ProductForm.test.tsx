import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ProductForm } from "@/components/admin/ProductForm";
import { makeCategory, makeProductDetail, makeVariant } from "../../test-utils/fixtures";

describe("ProductForm", () => {
  it("disables submit until a name and a base price are provided (non-custom order)", async () => {
    const user = userEvent.setup();
    render(
      <ProductForm
        categories={[makeCategory()]}
        onSubmit={vi.fn()}
        onCancel={vi.fn()}
        submitting={false}
        error={null}
      />,
    );

    const submit = screen.getByRole("button", { name: "Create product" });
    expect(submit).toBeDisabled();

    await user.type(screen.getByRole("textbox", { name: "Name" }), "New Cake");
    expect(submit).toBeDisabled(); // still no base price

    await user.type(screen.getByLabelText(/Base price/), "2450.00");
    expect(submit).toBeEnabled();
  });

  it("hides the base price field and allows submit without one when 'Custom order' is checked", async () => {
    const user = userEvent.setup();
    render(
      <ProductForm
        categories={[makeCategory()]}
        onSubmit={vi.fn()}
        onCancel={vi.fn()}
        submitting={false}
        error={null}
      />,
    );

    await user.type(screen.getByRole("textbox", { name: "Name" }), "Custom Cake");
    await user.click(screen.getByLabelText(/Custom order/));

    expect(screen.queryByLabelText(/Base price/)).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Create product" })).toBeEnabled();
  });

  it("calls onSubmit with the current form values", async () => {
    const onSubmit = vi.fn();
    const user = userEvent.setup();
    const category = makeCategory({ id: 1 });
    render(
      <ProductForm
        categories={[category]}
        onSubmit={onSubmit}
        onCancel={vi.fn()}
        submitting={false}
        error={null}
      />,
    );

    await user.type(screen.getByRole("textbox", { name: "Name" }), "New Cake");
    await user.type(screen.getByLabelText(/Base price/), "2450.00");
    await user.click(screen.getByRole("button", { name: "Create product" }));

    expect(onSubmit).toHaveBeenCalledWith(
      expect.objectContaining({
        name: "New Cake",
        category_id: 1,
        base_price: "2450.00",
        is_custom_order: false,
        variants: [],
        images: [],
      }),
    );
  });

  it("calls onCancel when Cancel is clicked", async () => {
    const onCancel = vi.fn();
    const user = userEvent.setup();
    render(
      <ProductForm
        categories={[makeCategory()]}
        onSubmit={vi.fn()}
        onCancel={onCancel}
        submitting={false}
        error={null}
      />,
    );

    await user.click(screen.getByRole("button", { name: "Cancel" }));
    expect(onCancel).toHaveBeenCalled();
  });

  it("pre-fills from an existing product when editing, including its variants", () => {
    const category = makeCategory({ id: 1 });
    const editing = makeProductDetail({
      name: "Black Forest",
      category_id: 1,
      base_price: "2450.00",
      variants: [makeVariant({ label: "2 lb", price: "2450.00" })],
    });

    render(
      <ProductForm
        categories={[category]}
        editing={editing}
        onSubmit={vi.fn()}
        onCancel={vi.fn()}
        submitting={false}
        error={null}
      />,
    );

    expect(screen.getByDisplayValue("Black Forest")).toBeInTheDocument();
    // Both the base price and the variant price are "2450.00".
    expect(screen.getAllByDisplayValue("2450.00")).toHaveLength(2);
    expect(screen.getByDisplayValue("2 lb")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Save changes" })).toBeInTheDocument();
  });

  it("shows the passed-in error message", () => {
    render(
      <ProductForm
        categories={[makeCategory()]}
        onSubmit={vi.fn()}
        onCancel={vi.fn()}
        submitting={false}
        error="Could not create product."
      />,
    );
    expect(screen.getByText("Could not create product.")).toBeInTheDocument();
  });
});
