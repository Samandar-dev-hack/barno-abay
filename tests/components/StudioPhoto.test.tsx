/** @vitest-environment jsdom */
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { ProductForm, type ProductFormProps } from "@/components/admin/ProductForm";
import { studioModels } from "@/lib/ai/studio-models";
import { makeProduct } from "../fixtures/product";

const AI = "data:image/jpeg;base64,QUJD";

function setup(over: Partial<ProductFormProps> = {}) {
  const make = vi.fn(async () => AI);
  const props: ProductFormProps = {
    product: makeProduct(),
    categories: [],
    onSave: vi.fn(async () => ({ ok: true as const, id: "p1" })),
    upload: vi.fn(async () => ({ url: "/ai.webp", thumbUrl: "/ai-t.webp" })),
    makeRailImage: vi.fn(async () => "/rail.webp"),
    studio: {
      models: [
        { id: "m1", name: "Oq sut Dubay", url: "/m1.webp", thumbUrl: "/m1t.webp" },
        { id: "m2", name: "Kimono", url: "/m2.webp", thumbUrl: "/m2t.webp" },
      ],
      make,
    },
    ...over,
  };
  render(<ProductForm {...props} />);
  return { props, make };
}

describe("AI studio photo", () => {
  it("sends the photo with the chosen model and puts the accepted result first", async () => {
    const { props, make } = setup();
    await userEvent.click(screen.getAllByRole("button", { name: "1-rasmni AI bilan chiroyli qilish" })[0]);
    await userEvent.click(screen.getByRole("button", { name: "Kimono" }));
    await userEvent.click(screen.getByRole("button", { name: "Chiroyli qilish" }));
    expect(make).toHaveBeenCalledWith("/q1.webp", "/m2.webp");
    expect(await screen.findByAltText("AI rasm")).toHaveAttribute("src", AI);

    await userEvent.click(screen.getByRole("button", { name: "Qabul qilish" }));
    await vi.waitFor(() => expect(screen.getByAltText("Qora, 1-rasm")).toHaveAttribute("src", "/ai-t.webp"));
    expect(screen.getByAltText("Qora, 2-rasm")).toHaveAttribute("src", "/q1t.webp");
    expect(screen.queryByRole("dialog", { name: "AI bilan chiroyli qilish" })).toBeNull();
    expect(props.makeRailImage).toHaveBeenCalledWith(expect.any(File), { hanger: false });
  });

  it("can run without a model", async () => {
    const { make } = setup();
    await userEvent.click(screen.getAllByRole("button", { name: "1-rasmni AI bilan chiroyli qilish" })[0]);
    await userEvent.click(screen.getByRole("button", { name: "Modelsiz" }));
    await userEvent.click(screen.getByRole("button", { name: "Chiroyli qilish" }));
    expect(make).toHaveBeenCalledWith("/q1.webp", null);
  });

  it("shows the AI error and keeps the photos as they were", async () => {
    const { props } = setup({
      studio: { models: [], make: vi.fn(async () => Promise.reject(new Error("AI kaliti noto'g'ri yoki faol emas"))) },
    });
    await userEvent.click(screen.getAllByRole("button", { name: "1-rasmni AI bilan chiroyli qilish" })[1]);
    await userEvent.click(screen.getByRole("button", { name: "Chiroyli qilish" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("AI kaliti noto'g'ri yoki faol emas");
    expect(screen.queryByRole("button", { name: "Qabul qilish" })).toBeNull();
    expect(props.upload).not.toHaveBeenCalled();
  });

  it("closing without accepting changes nothing", async () => {
    const { props } = setup();
    await userEvent.click(screen.getAllByRole("button", { name: "1-rasmni AI bilan chiroyli qilish" })[0]);
    await userEvent.click(screen.getByRole("button", { name: "Chiroyli qilish" }));
    await screen.findByAltText("AI rasm");
    await userEvent.click(screen.getByRole("button", { name: "Yopish" }));
    expect(screen.getByAltText("Qora, 1-rasm")).toHaveAttribute("src", "/q1t.webp");
    expect(props.upload).not.toHaveBeenCalled();
  });

  it("models are other abayas with a photo", () => {
    const withPhoto = makeProduct({ id: "a" });
    const noPhoto = makeProduct({ id: "b", colors: [] });
    const self = makeProduct({ id: "self" });
    expect(studioModels([withPhoto, noPhoto, self], "self")).toEqual([
      { id: "a", name: "Qora Dubay abaya", url: "/q1.webp", thumbUrl: "/q1t.webp" },
    ]);
  });
});
