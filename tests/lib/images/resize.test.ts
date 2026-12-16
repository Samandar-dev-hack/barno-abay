/** @vitest-environment jsdom */
import { afterEach, describe, expect, it, vi } from "vitest";
import { ImageDecodeError, resizeImage, targetSize } from "@/lib/images/resize";

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe("targetSize", () => {
  it("shrinks the longest side to the limit", () => {
    expect(targetSize(4000, 3000, 1600)).toEqual({ width: 1600, height: 1200 });
    expect(targetSize(3000, 4000, 600)).toEqual({ width: 450, height: 600 });
  });
  it("never enlarges", () => {
    expect(targetSize(800, 600, 1600)).toEqual({ width: 800, height: 600 });
  });
});

function mockCanvas() {
  const drawImage = vi.fn();
  vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue({ drawImage } as never);
  vi.spyOn(HTMLCanvasElement.prototype, "toBlob").mockImplementation(function (cb, type) {
    cb(new Blob(["x"], { type: type ?? "image/png" }));
  });
  return drawImage;
}

describe("resizeImage", () => {
  it("draws a big photo at 1600 wide and returns webp", async () => {
    const drawImage = mockCanvas();
    vi.stubGlobal(
      "createImageBitmap",
      vi.fn(async () => ({ width: 4000, height: 3000, close: () => {} })),
    );
    const blob = await resizeImage(new File(["x"], "a.jpg", { type: "image/jpeg" }), 1600);
    expect(drawImage).toHaveBeenCalledWith(expect.anything(), 0, 0, 1600, 1200);
    expect(blob.type).toBe("image/webp");
  });

  it("falls back to JPEG when the browser cannot encode WebP", async () => {
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue({ drawImage: vi.fn() } as never);
    const toBlob = vi.spyOn(HTMLCanvasElement.prototype, "toBlob").mockImplementation(function (cb, type) {
      cb(new Blob(["x"], { type: type === "image/jpeg" ? "image/jpeg" : "image/png" }));
    });
    vi.stubGlobal(
      "createImageBitmap",
      vi.fn(async () => ({ width: 1000, height: 1000, close: () => {} })),
    );
    const blob = await resizeImage(new File(["x"], "a.jpg", { type: "image/jpeg" }), 1600);
    expect(blob.type).toBe("image/jpeg");
    expect(toBlob.mock.calls.map((c) => c[1])).toEqual(["image/webp", "image/jpeg"]);
  });

  it("resizeImage rejects undecodable file", async () => {
    mockCanvas();
    vi.stubGlobal(
      "createImageBitmap",
      vi.fn(async () => Promise.reject(new Error("decode"))),
    );
    await expect(resizeImage(new File(["x"], "a.heic", { type: "image/heic" }), 1600)).rejects.toBeInstanceOf(ImageDecodeError);
  });

  it("rejects files over 25 MB before decoding", async () => {
    const decode = vi.fn();
    vi.stubGlobal("createImageBitmap", decode);
    const big = new File([new Uint8Array(1)], "big.jpg", { type: "image/jpeg" });
    Object.defineProperty(big, "size", { value: 26 * 1024 * 1024 });
    await expect(resizeImage(big, 1600)).rejects.toThrow("25 MB");
    expect(decode).not.toHaveBeenCalled();
  });
});
