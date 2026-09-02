import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ImageGallery } from "@/components/storefront/ImageGallery";
import { makeImage } from "../../test-utils/fixtures";

describe("ImageGallery", () => {
  it("shows a placeholder when there are no images", () => {
    render(<ImageGallery images={[]} productName="Cake" />);
    expect(screen.getByText("No image available")).toBeInTheDocument();
  });

  it("shows the cover image as the main image and no thumbnails for a single image", () => {
    render(
      <ImageGallery
        images={[makeImage({ url: "/only.jpg", alt: "Only shot", is_cover: true })]}
        productName="Cake"
      />,
    );
    const mainImage = screen.getByAltText("Only shot");
    expect(mainImage).toBeInTheDocument();
    expect(screen.queryAllByRole("button")).toHaveLength(0);
  });

  it("renders a thumbnail per image, ordered by sort, when there are multiple", () => {
    render(
      <ImageGallery
        images={[
          makeImage({ url: "/b.jpg", alt: "Second", is_cover: false, sort: 1 }),
          makeImage({ url: "/a.jpg", alt: "First", is_cover: true, sort: 0 }),
        ]}
        productName="Cake"
      />,
    );
    const thumbnails = screen.getAllByRole("button");
    expect(thumbnails).toHaveLength(2);
    expect(thumbnails[0]).toHaveAccessibleName("First");
    expect(thumbnails[1]).toHaveAccessibleName("Second");
  });

  it("switches the main image when a thumbnail is clicked", async () => {
    const user = userEvent.setup();
    render(
      <ImageGallery
        images={[
          makeImage({ url: "/a.jpg", alt: "Cover shot", is_cover: true, sort: 0 }),
          makeImage({ url: "/b.jpg", alt: "Side shot", is_cover: false, sort: 1 }),
        ]}
        productName="Cake"
      />,
    );

    expect(screen.getAllByAltText("Cover shot")).toHaveLength(2); // large image + its own thumbnail

    await user.click(screen.getByRole("button", { name: "Side shot" }));

    expect(screen.getAllByAltText("Side shot")).toHaveLength(2); // now the large image too
  });
});
