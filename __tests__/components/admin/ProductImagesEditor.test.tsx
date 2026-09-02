import { afterEach, describe, expect, it, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ProductImagesEditor } from "@/components/admin/ProductImagesEditor";
import * as adminApi from "@/lib/admin-api";
import { makeImage } from "../../test-utils/fixtures";

afterEach(() => {
  vi.restoreAllMocks();
});

describe("ProductImagesEditor", () => {
  it("renders each image with its alt text and marks the cover image", () => {
    const images = [
      makeImage({ url: "/a.jpg", alt: "Front", is_cover: true, sort: 0 }),
      makeImage({ url: "/b.jpg", alt: "Side", is_cover: false, sort: 1 }),
    ];
    render(<ProductImagesEditor images={images} onChange={vi.fn()} />);

    expect(screen.getByDisplayValue("Front")).toBeInTheDocument();
    expect(screen.getByDisplayValue("Side")).toBeInTheDocument();
    expect(screen.getByText("Cover")).toBeInTheDocument();
    expect(screen.getByText("Set cover")).toBeInTheDocument();
  });

  it("uploading a new image appends it and marks it as the cover when the list was empty", async () => {
    vi.spyOn(adminApi, "uploadImage").mockResolvedValue({ url: "/new.jpg" });
    const onChange = vi.fn();
    const user = userEvent.setup();
    render(<ProductImagesEditor images={[]} onChange={onChange} />);

    const file = new File(["bytes"], "new.jpg", { type: "image/jpeg" });
    await user.upload(screen.getByLabelText("Add product image"), file);

    await waitFor(() =>
      expect(onChange).toHaveBeenCalledWith([
        { url: "/new.jpg", alt: null, is_cover: true, sort: 0 },
      ]),
    );
  });

  it("moves setCover to the clicked image and unsets the previous cover", async () => {
    const onChange = vi.fn();
    const user = userEvent.setup();
    const images = [
      makeImage({ url: "/a.jpg", alt: "Front", is_cover: true, sort: 0 }),
      makeImage({ url: "/b.jpg", alt: "Side", is_cover: false, sort: 1 }),
    ];
    render(<ProductImagesEditor images={images} onChange={onChange} />);

    await user.click(screen.getByText("Set cover"));

    expect(onChange).toHaveBeenCalledWith([
      { ...images[0], is_cover: false },
      { ...images[1], is_cover: true },
    ]);
  });

  it("swaps order and re-sorts when moving an image later", async () => {
    const onChange = vi.fn();
    const user = userEvent.setup();
    const images = [
      makeImage({ url: "/a.jpg", alt: "Front", is_cover: true, sort: 0 }),
      makeImage({ url: "/b.jpg", alt: "Side", is_cover: false, sort: 1 }),
    ];
    render(<ProductImagesEditor images={images} onChange={onChange} />);

    // Both images render a "Move later" button; the second one is disabled (it's already last).
    await user.click(screen.getAllByLabelText("Move later")[0]);

    expect(onChange).toHaveBeenCalledWith([
      { ...images[1], sort: 0 },
      { ...images[0], sort: 1 },
    ]);
  });

  it("removing the cover image promotes the next image to cover", async () => {
    const onChange = vi.fn();
    const user = userEvent.setup();
    const images = [
      makeImage({ url: "/a.jpg", alt: "Front", is_cover: true, sort: 0 }),
      makeImage({ url: "/b.jpg", alt: "Side", is_cover: false, sort: 1 }),
    ];
    render(<ProductImagesEditor images={images} onChange={onChange} />);

    await user.click(screen.getAllByText("Remove")[0]);

    expect(onChange).toHaveBeenCalledWith([
      { ...images[1], is_cover: true, sort: 0 },
    ]);
  });

  it("editing alt text updates only that image", async () => {
    const onChange = vi.fn();
    const user = userEvent.setup();
    const images = [makeImage({ url: "/a.jpg", alt: "Front", is_cover: true, sort: 0 })];
    render(<ProductImagesEditor images={images} onChange={onChange} />);

    await user.type(screen.getByDisplayValue("Front"), "!");

    expect(onChange).toHaveBeenLastCalledWith([{ ...images[0], alt: "Front!" }]);
  });
});
