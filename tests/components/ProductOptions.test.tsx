/** @vitest-environment jsdom */
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { ProductOptions } from "@/components/shop/ProductOptions";
import { makeProduct } from "../fixtures/product";

describe("ProductOptions", () => {
  it("switches the gallery to the chosen colour", async () => {
    render(<ProductOptions product={makeProduct()} onAdd={() => {}} />);
    expect(screen.getAllByRole("img", { name: /Qora Dubay abaya/ })[0]).toHaveAttribute("src", "/q1.webp");
    await userEvent.click(screen.getByRole("radio", { name: "Bej" }));
    expect(screen.getAllByRole("img", { name: /Qora Dubay abaya/ })[0]).toHaveAttribute("src", "/b1.webp");
  });

  it("marks a sold-out size and blocks it", async () => {
    render(<ProductOptions product={makeProduct()} onAdd={() => {}} />);
    const s = screen.getByRole("radio", { name: "S — tugadi" });
    expect(s).toBeDisabled();
    expect(screen.getByRole("radio", { name: "M" })).toBeEnabled();
  });

  it("asks for a size before adding", async () => {
    const onAdd = vi.fn();
    render(<ProductOptions product={makeProduct()} onAdd={onAdd} />);
    const button = screen.getByRole("button", { name: "Razmerni tanlang" });
    expect(button).toBeDisabled();
    await userEvent.click(screen.getByRole("radio", { name: "M" }));
    await userEvent.click(screen.getByRole("button", { name: "Savatga qo'shish" }));
    expect(onAdd).toHaveBeenCalledWith({ productId: "p1", colorId: "c1", size: "M", qty: 1 });
  });

  it("keeps the chosen quantity", async () => {
    const onAdd = vi.fn();
    render(<ProductOptions product={makeProduct()} onAdd={onAdd} />);
    await userEvent.click(screen.getByRole("radio", { name: "M" }));
    await userEvent.click(screen.getByRole("button", { name: "Sonini oshirish" }));
    await userEvent.click(screen.getByRole("button", { name: "Savatga qo'shish" }));
    expect(onAdd).toHaveBeenCalledWith({ productId: "p1", colorId: "c1", size: "M", qty: 2 });
  });

  it("shows Tugadi when every cell is sold out", () => {
    const p = makeProduct();
    render(<ProductOptions product={{ ...p, stock: p.stock.map((s) => ({ ...s, inStock: false })) }} onAdd={() => {}} />);
    expect(screen.getByRole("button", { name: "Tugadi" })).toBeDisabled();
  });

  it("shows the old price struck through", () => {
    render(<ProductOptions product={makeProduct({ oldPrice: 520000 })} onAdd={() => {}} />);
    expect(screen.getByText("520 000 so'm").tagName).toBe("S");
    expect(screen.getByText("450 000 so'm")).toBeInTheDocument();
  });
});
