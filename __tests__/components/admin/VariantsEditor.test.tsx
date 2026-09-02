import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { VariantsEditor } from "@/components/admin/VariantsEditor";
import type { ProductVariantInput } from "@/types/admin";

describe("VariantsEditor", () => {
  it("renders a row per variant with its label and price", () => {
    const variants: ProductVariantInput[] = [
      { label: "1 lb", price: "1450.00", display_order: 0, is_available: true },
      { label: "2 lb", price: "2450.00", display_order: 1, is_available: true },
    ];
    render(<VariantsEditor variants={variants} onChange={vi.fn()} />);

    expect(screen.getByDisplayValue("1 lb")).toBeInTheDocument();
    expect(screen.getByDisplayValue("1450.00")).toBeInTheDocument();
    expect(screen.getByDisplayValue("2 lb")).toBeInTheDocument();
    expect(screen.getByDisplayValue("2450.00")).toBeInTheDocument();
  });

  it("appends a new blank variant when 'Add size variant' is clicked", async () => {
    const onChange = vi.fn();
    const user = userEvent.setup();
    render(<VariantsEditor variants={[]} onChange={onChange} />);

    await user.click(screen.getByText("+ Add size variant"));

    expect(onChange).toHaveBeenCalledWith([
      { label: "", price: "0.00", display_order: 0, is_available: true },
    ]);
  });

  it("updates a variant's label without touching the others", async () => {
    const onChange = vi.fn();
    const user = userEvent.setup();
    const variants: ProductVariantInput[] = [
      { label: "1 lb", price: "1450.00", display_order: 0, is_available: true },
    ];
    render(<VariantsEditor variants={variants} onChange={onChange} />);

    await user.type(screen.getByDisplayValue("1 lb"), "!");

    expect(onChange).toHaveBeenLastCalledWith([
      { label: "1 lb!", price: "1450.00", display_order: 0, is_available: true },
    ]);
  });

  it("unchecking Available updates that variant's is_available", async () => {
    const onChange = vi.fn();
    const user = userEvent.setup();
    const variants: ProductVariantInput[] = [
      { label: "1 lb", price: "1450.00", display_order: 0, is_available: true },
    ];
    render(<VariantsEditor variants={variants} onChange={onChange} />);

    await user.click(screen.getByRole("checkbox"));

    expect(onChange).toHaveBeenCalledWith([
      { label: "1 lb", price: "1450.00", display_order: 0, is_available: false },
    ]);
  });

  it("removes a variant and re-indexes display_order for the rest", async () => {
    const onChange = vi.fn();
    const user = userEvent.setup();
    const variants: ProductVariantInput[] = [
      { label: "1 lb", price: "1450.00", display_order: 0, is_available: true },
      { label: "2 lb", price: "2450.00", display_order: 1, is_available: true },
    ];
    render(<VariantsEditor variants={variants} onChange={onChange} />);

    await user.click(screen.getAllByText("Remove")[0]);

    expect(onChange).toHaveBeenCalledWith([
      { label: "2 lb", price: "2450.00", display_order: 0, is_available: true },
    ]);
  });
});
