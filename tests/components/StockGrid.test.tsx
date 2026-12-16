/** @vitest-environment jsdom */
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { StockGrid } from "@/components/admin/StockGrid";

const colors = [
  { id: "c1", name: "Qora", hex: "#111111" },
  { id: "c2", name: "Bej", hex: "#d9c7ae" },
];
const sizes = ["S", "M"];
const value = [
  { colorId: "c1", size: "S", inStock: false },
  { colorId: "c1", size: "M", inStock: true },
  { colorId: "c2", size: "S", inStock: true },
  { colorId: "c2", size: "M", inStock: true },
];

describe("StockGrid", () => {
  it("shows one checkbox per colour and size", () => {
    render(<StockGrid colors={colors} sizes={sizes} value={value} onChange={() => {}} />);
    expect(screen.getAllByRole("checkbox")).toHaveLength(4);
    expect(screen.getByRole("checkbox", { name: "Qora S" })).not.toBeChecked();
    expect(screen.getByRole("checkbox", { name: "Bej M" })).toBeChecked();
  });

  it("flips one cell", async () => {
    const onChange = vi.fn();
    render(<StockGrid colors={colors} sizes={sizes} value={value} onChange={onChange} />);
    await userEvent.click(screen.getByRole("checkbox", { name: "Bej S" }));
    expect(onChange).toHaveBeenCalledWith([value[0], value[1], { colorId: "c2", size: "S", inStock: false }, value[3]]);
  });

  it("marks a whole colour sold out", async () => {
    const onChange = vi.fn();
    render(<StockGrid colors={colors} sizes={sizes} value={value} onChange={onChange} />);
    await userEvent.click(screen.getByRole("button", { name: "Bej: rang tugadi" }));
    expect(onChange).toHaveBeenCalledWith([value[0], value[1], { ...value[2], inStock: false }, { ...value[3], inStock: false }]);
  });
});
