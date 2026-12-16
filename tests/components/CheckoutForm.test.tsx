/** @vitest-environment jsdom */
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { CheckoutForm, type CheckoutFormProps } from "@/components/shop/CheckoutForm";
import { normalizePhone } from "@/lib/format";
import type { PlaceOrderResult } from "@/lib/orders/place-order";
import { makeProduct } from "../fixtures/product";

const regions = [
  { id: "r1", name: "Toshkent shahri", deliveryFee: 0, sort: 1 },
  { id: "r12", name: "Samarqand", deliveryFee: 35000, sort: 12 },
];

function setup(over: Partial<CheckoutFormProps> = {}) {
  const props: CheckoutFormProps = {
    lines: [{ productId: "p1", colorId: "c1", size: "M", qty: 1 }],
    products: [makeProduct()],
    regions,
    action: vi.fn(async (): Promise<PlaceOrderResult> => ({ ok: false, error: "too_many" })),
    onSetQty: vi.fn(),
    onRemoveLine: vi.fn(),
    onSuccess: vi.fn(),
    ...over,
  };
  render(<CheckoutForm {...props} />);
  return props;
}

async function fill() {
  await userEvent.type(screen.getByLabelText("Ismingiz"), "Malika");
  await userEvent.type(screen.getByLabelText("Telefon"), "901234567");
  await userEvent.selectOptions(screen.getByLabelText("Viloyat"), "r12");
  await userEvent.type(screen.getByLabelText("Manzil"), "Registon ko'chasi 5");
}

describe("CheckoutForm", () => {
  it("shows delivery for the chosen region and the total", async () => {
    setup();
    await userEvent.selectOptions(screen.getByLabelText("Viloyat"), "r12");
    expect(screen.getByText("Yetkazib berish: 35 000 so'm")).toBeInTheDocument();
    expect(screen.getByTestId("total")).toHaveTextContent("485 000 so'm");
    await userEvent.selectOptions(screen.getByLabelText("Viloyat"), "r1");
    expect(screen.getByText("Yetkazib berish: bepul")).toBeInTheDocument();
    expect(screen.getByTestId("total")).toHaveTextContent("450 000 so'm");
  });

  it("sends once while the first tap is pending", async () => {
    let release: (r: PlaceOrderResult) => void = () => {};
    const action = vi.fn(() => new Promise<PlaceOrderResult>((r) => (release = r)));
    const props = setup({ action });
    await fill();
    const button = screen.getByRole("button", { name: "Buyurtma berish" });
    await userEvent.click(button);
    await userEvent.click(button);
    expect(action).toHaveBeenCalledTimes(1);
    expect(screen.getByRole("button", { name: "Yuborilmoqda…" })).toBeDisabled();
    const sent = action.mock.calls[0] as unknown as [Record<string, unknown>];
    expect(sent[0]).toMatchObject({ customerName: "Malika", phone: "901234567", regionId: "r12" });
    expect(sent[0].lines).toEqual([{ ...props.lines[0], seenPrice: 450000 }]);
    expect(typeof sent[0].orderKey).toBe("string");
    release({ ok: false, error: "too_many" });
    expect(await screen.findByRole("alert")).toHaveTextContent("Siz yaqinda buyurtma bergansiz");
  });

  it("marks stale lines and offers to remove them", async () => {
    const props = setup({
      action: vi.fn(
        async () => ({ ok: false, error: "unavailable", problems: [{ index: 0, reason: "out_of_stock" }] }) as PlaceOrderResult,
      ),
    });
    await fill();
    await userEvent.click(screen.getByRole("button", { name: "Buyurtma berish" }));
    const item = await screen.findByRole("listitem");
    expect(within(item).getByText("Bu razmer tugadi")).toBeInTheDocument();
    await userEvent.click(within(item).getByRole("button", { name: "Savatdan olib tashlash" }));
    expect(props.onRemoveLine).toHaveBeenCalledWith(0);
  });

  it("shows field messages from the server", async () => {
    setup({
      action: vi.fn(
        async () => ({ ok: false, error: "invalid", fieldErrors: { phone: "Telefon raqami noto'g'ri" } }) as PlaceOrderResult,
      ),
    });
    await fill();
    await userEvent.click(screen.getByRole("button", { name: "Buyurtma berish" }));
    expect(await screen.findByText("Telefon raqami noto'g'ri")).toBeInTheDocument();
    expect(screen.getByLabelText("Telefon")).toHaveAttribute("aria-invalid", "true");
  });

  it("hands the order over on success", async () => {
    const order = { number: "B-1001" };
    const props = setup({ action: vi.fn(async () => ({ ok: true, order }) as unknown as PlaceOrderResult) });
    await fill();
    await userEvent.click(screen.getByRole("button", { name: "Buyurtma berish" }));
    await vi.waitFor(() => expect(props.onSuccess).toHaveBeenCalledWith(order));
  });

  it("accepts a full number typed with +998", async () => {
    const action = vi.fn(async (): Promise<PlaceOrderResult> => ({ ok: false, error: "too_many" }));
    setup({ action });
    await userEvent.type(screen.getByLabelText("Ismingiz"), "Malika");
    await userEvent.type(screen.getByLabelText("Telefon"), "+998 90 123 45 67");
    await userEvent.selectOptions(screen.getByLabelText("Viloyat"), "r12");
    await userEvent.type(screen.getByLabelText("Manzil"), "Registon ko'chasi 5");
    await userEvent.click(screen.getByRole("button", { name: "Buyurtma berish" }));
    const sent = (action.mock.calls[0] as unknown as [{ phone: string }])[0];
    expect(normalizePhone(sent.phone)).toBe("+998901234567");
  });

  it("sends the price the customer saw and shows a changed price", async () => {
    const action = vi
      .fn<(raw: unknown) => Promise<PlaceOrderResult>>()
      .mockResolvedValueOnce({
        ok: false,
        error: "unavailable",
        problems: [{ index: 0, reason: "price_changed", price: 470000 }],
      })
      .mockResolvedValueOnce({ ok: false, error: "too_many" });
    setup({ action });
    await fill();
    await userEvent.click(screen.getByRole("button", { name: "Buyurtma berish" }));
    const first = (action.mock.calls[0] as unknown as [{ lines: { seenPrice: number }[] }])[0];
    expect(first.lines[0].seenPrice).toBe(450000);
    expect(await screen.findByText("Narxi o'zgardi: 470 000 so'm")).toBeInTheDocument();
    expect(screen.getByTestId("total")).toHaveTextContent("505 000 so'm");
    await userEvent.click(screen.getByRole("button", { name: "Buyurtma berish" }));
    const second = (action.mock.calls[1] as unknown as [{ lines: { seenPrice: number }[] }])[0];
    expect(second.lines[0].seenPrice).toBe(470000);
  });

  it("lists the line with colour, size and price", () => {
    setup();
    const item = screen.getByRole("listitem");
    expect(item).toHaveTextContent("Qora Dubay abaya");
    expect(item).toHaveTextContent("Qora · M");
    expect(item).toHaveTextContent("450 000 so'm");
  });
});
