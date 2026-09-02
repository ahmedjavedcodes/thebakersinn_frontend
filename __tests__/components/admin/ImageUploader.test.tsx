import { afterEach, describe, expect, it, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ImageUploader } from "@/components/admin/ImageUploader";
import { ApiError } from "@/lib/api";
import * as adminApi from "@/lib/admin-api";

afterEach(() => {
  vi.restoreAllMocks();
});

describe("ImageUploader", () => {
  it("uploads the selected file and reports the returned URL", async () => {
    const uploadSpy = vi
      .spyOn(adminApi, "uploadImage")
      .mockResolvedValue({ url: "/static/uploads/new.png" });
    const onUploaded = vi.fn();
    const user = userEvent.setup();

    render(<ImageUploader onUploaded={onUploaded} label="Category icon" />);

    const file = new File(["bytes"], "icon.png", { type: "image/png" });
    const input = screen.getByLabelText("Category icon") as HTMLInputElement;
    await user.upload(input, file);

    await waitFor(() => expect(onUploaded).toHaveBeenCalledWith("/static/uploads/new.png"));
    expect(uploadSpy).toHaveBeenCalledWith(file);
  });

  it("shows an error message and does not call onUploaded when the upload fails", async () => {
    vi.spyOn(adminApi, "uploadImage").mockRejectedValue(
      new ApiError(413, "File too large."),
    );
    const onUploaded = vi.fn();
    const user = userEvent.setup();

    render(<ImageUploader onUploaded={onUploaded} label="Product image" />);

    const file = new File(["bytes"], "huge.png", { type: "image/png" });
    await user.upload(screen.getByLabelText("Product image"), file);

    expect(await screen.findByText("File too large.")).toBeInTheDocument();
    expect(onUploaded).not.toHaveBeenCalled();
  });
});
