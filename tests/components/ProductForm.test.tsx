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
});
