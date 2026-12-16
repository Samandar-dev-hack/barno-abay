/** @vitest-environment jsdom */
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { ProductForm, type ProductFormProps } from "@/components/admin/ProductForm";
import { makeProduct } from "../fixtures/product";

function setup(over: Partial<ProductFormProps> = {}) {
  const props: ProductFormProps = {
    product: makeProduct(),
    categories: [{ id: "cat1", name: "Dubay", slug: "dubay", sort: 1 }],
    onSave: vi.fn(async () => ({ ok: true as const, id: "p1" })),
    upload: vi.fn(async () => ({ url: "/u.webp", thumbUrl: "/ut.webp" })),
    ...over,
  };
  render(<ProductForm {...props} />);
  return props;
}

describe("ProductForm", () => {
  it("adding a size keeps earlier stock flags", async () => {
    setup();
    await userEvent.type(screen.getByLabelText("Yangi razmer"), "L");
    await userEvent.click(screen.getByRole("button", { name: "Razmer qo'shish" }));
    expect(screen.getByRole("checkbox", { name: "Qora S" })).not.toBeChecked();
    expect(screen.getByRole("checkbox", { name: "Qora L" })).toBeChecked();
  });

  it("removing a colour removes its row", async () => {
    setup();
    await userEvent.click(screen.getByRole("button", { name: "Bej rangini o'chirish" }));
    expect(screen.queryByRole("checkbox", { name: "Bej S" })).toBeNull();
  });

  it("a colour without photos blocks saving", async () => {
    const props = setup();
    await userEvent.click(screen.getByRole("button", { name: "Rang qo'shish" }));
    await userEvent.click(screen.getByRole("button", { name: "Saqlash" }));
    expect(await screen.findByText("Har rangga kamida bitta rasm")).toBeInTheDocument();
    expect(props.onSave).not.toHaveBeenCalled();
  });

  it("a slow upload keeps changes made while it runs", async () => {
    let finish: (ref: { url: string; thumbUrl: string }) => void = () => {};
    const upload = vi.fn(() => new Promise<{ url: string; thumbUrl: string }>((r) => (finish = r)));
    setup({ upload });
    const fileInput = screen.getAllByLabelText(/Rasm qo.shish/)[0] as HTMLInputElement;
    await userEvent.upload(fileInput, new File(["x"], "a.jpg", { type: "image/jpeg" }));
    const nameInput = screen.getAllByLabelText("Rang nomi")[0];
    await userEvent.clear(nameInput);
    await userEvent.type(nameInput, "Ko'mir");
    await userEvent.click(screen.getAllByRole("button", { name: "1-rasmni o'chirish" })[0]);
    finish({ url: "/new.webp", thumbUrl: "/new-t.webp" });
    await vi.waitFor(() => expect(screen.getByAltText("Ko'mir, 1-rasm")).toHaveAttribute("src", "/new-t.webp"));
    expect(screen.getAllByLabelText("Rang nomi")[0]).toHaveValue("Ko'mir");
    expect(screen.queryByAltText("Ko'mir, 2-rasm")).toBeNull();
  });

  it("saves the edited product with its stock", async () => {
    const props = setup();
    const price = screen.getByLabelText("Narx (so'm)");
    await userEvent.clear(price);
    await userEvent.type(price, "470000");
    await userEvent.click(screen.getByRole("button", { name: "Saqlash" }));
    expect(props.onSave).toHaveBeenCalledTimes(1);
    const [input, id] = (props.onSave as ReturnType<typeof vi.fn>).mock.calls[0];
    expect(id).toBe("p1");
    expect(input.price).toBe(470000);
    expect(input.colors.map((c: { id: string }) => c.id)).toEqual(["c1", "c2"]);
    expect(input.stock).toContainEqual({ colorId: "c1", size: "S", inStock: false });
    expect(await screen.findByText("Saqlandi")).toBeInTheDocument();
  });

  it("the first photo of the first colour becomes the hanger image automatically", async () => {
    const makeRailImage = vi.fn(async () => "/rail.webp");
    const product = makeProduct({ railImage: null, colors: [{ id: "c1", name: "Qora", hex: "#111111", images: [] }] });
    const props = setup({ product, makeRailImage });
    const file = new File(["x"], "a.jpg", { type: "image/jpeg" });
    await userEvent.upload(screen.getAllByLabelText(/Rasm qo.shish/)[0] as HTMLInputElement, file);
    await vi.waitFor(() => expect(screen.getByAltText("Relsdagi ko'rinish")).toHaveAttribute("src", "/rail.webp"));
    expect(makeRailImage).toHaveBeenCalledWith(file, undefined);
    await userEvent.click(screen.getByRole("button", { name: "Saqlash" }));
    expect((props.onSave as ReturnType<typeof vi.fn>).mock.calls[0][0].railImage).toBe("/rail.webp");
  });

  it("makes the hanger image from the main photo on request", async () => {
    const makeRailImage = vi.fn(async () => "/rail2.webp");
    setup({ product: makeProduct({ railImage: null }), makeRailImage });
    await userEvent.click(screen.getByRole("button", { name: "Asosiy rasmdan yaratish" }));
    expect(makeRailImage).toHaveBeenCalledWith("/q1.webp", undefined);
    expect(await screen.findByAltText("Relsdagi ko'rinish")).toHaveAttribute("src", "/rail2.webp");
  });

  it("can drop the hanger image", async () => {
    const props = setup({ product: makeProduct({ railImage: "/r.webp" }) });
    await userEvent.click(screen.getByRole("button", { name: "Rels rasmini olib tashlash" }));
    await userEvent.click(screen.getByRole("button", { name: "Saqlash" }));
    expect((props.onSave as ReturnType<typeof vi.fn>).mock.calls[0][0].railImage).toBeNull();
  });

  it("shows why the hanger image failed", async () => {
    const makeRailImage = vi.fn(async () => {
      throw new Error("Rasmda abaya topilmadi");
    });
    setup({ product: makeProduct({ railImage: null }), makeRailImage });
    await userEvent.click(screen.getByRole("button", { name: "Asosiy rasmdan yaratish" }));
    expect(await screen.findByText("Rasmda abaya topilmadi")).toBeInTheDocument();
  });
});
