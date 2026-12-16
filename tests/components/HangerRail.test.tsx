/** @vitest-environment jsdom */
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { HangerRail } from "@/components/shop/HangerRail";
import { makeProduct } from "../fixtures/product";

describe("HangerRail", () => {
  it("links every abaya with its name and price", () => {
    const products = [makeProduct(), makeProduct({ id: "p2", slug: "kimono", name: "Kimono", price: 380000 })];
    render(<HangerRail products={products} />);
    const links = screen.getAllByRole("link", { name: /so'm$/ });
    expect(links.map((l) => l.getAttribute("href"))).toEqual(["/abaya/qora-dubay-abaya", "/abaya/kimono"]);
    expect(screen.getByRole("link", { name: "Kimono, 380 000 so'm" })).toBeInTheDocument();
    expect(screen.getByText("380 000 so'm")).toBeInTheDocument();
  });

  it("uses the rail image when set, else the main thumbnail", () => {
    render(<HangerRail products={[makeProduct(), makeProduct({ id: "p2", slug: "x", name: "X", railImage: "/rail.png" })]} />);
    const imgs = screen.getAllByRole("img");
    expect(imgs.map((i) => i.getAttribute("src"))).toEqual(["/q1t.webp", "/rail.png"]);
  });
});
