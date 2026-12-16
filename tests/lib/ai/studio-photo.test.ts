import { describe, expect, it, vi } from "vitest";
import { makeStudioPhoto, StudioPhotoError } from "@/lib/ai/studio-photo";

const jpeg = (s: string) => ({ type: "image/jpeg", bytes: new TextEncoder().encode(s) });

function okResponse(data: string, mime?: string) {
  return new Response(
    JSON.stringify({
      steps: [
        { type: "user_input", content: [] },
        {
          type: "model_output",
          content: [
            { type: "text", text: "ok" },
            { type: "image", data, ...(mime ? { mime_type: mime } : {}) },
          ],
        },
      ],
    }),
    { status: 200 },
  );
}

describe("makeStudioPhoto", () => {
  it("sends the photo and the model as two images with the key in a header", async () => {
    const fetch = vi.fn(async () => okResponse("QUJD"));
    await makeStudioPhoto({ source: jpeg("src"), reference: jpeg("ref") }, { apiKey: "k1", model: "m1", fetch });
    const [url, init] = fetch.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe("https://generativelanguage.googleapis.com/v1beta/interactions");
    expect((init.headers as Record<string, string>)["x-goog-api-key"]).toBe("k1");
    const body = JSON.parse(init.body as string);
    expect(body.model).toBe("m1");
    const images = body.input.filter((p: { type: string }) => p.type === "image");
    expect(images).toEqual([
      { type: "image", mime_type: "image/jpeg", data: btoa("src") },
      { type: "image", mime_type: "image/jpeg", data: btoa("ref") },
    ]);
    expect(body.response_format).toMatchObject({ type: "image", aspect_ratio: "3:4" });
  });

  it("works without a model image", async () => {
    const fetch = vi.fn(async () => okResponse("QUJD"));
    await makeStudioPhoto({ source: jpeg("src") }, { apiKey: "k", fetch });
    const body = JSON.parse((fetch.mock.calls[0] as unknown as [string, RequestInit])[1].body as string);
    expect(body.input.filter((p: { type: string }) => p.type === "image")).toHaveLength(1);
  });

  it("returns the generated image as a data URL", async () => {
    const fetch = vi.fn(async () => okResponse("QUJD", "image/png"));
    expect(await makeStudioPhoto({ source: jpeg("s") }, { apiKey: "k", fetch })).toBe("data:image/png;base64,QUJD");
  });

  it("falls back to JPEG when the reply has no mime type", async () => {
    const fetch = vi.fn(async () => okResponse("QUJD"));
    expect(await makeStudioPhoto({ source: jpeg("s") }, { apiKey: "k", fetch })).toBe("data:image/jpeg;base64,QUJD");
  });

  it("explains a rejected key in Uzbek", async () => {
    const fetch = vi.fn(async () => new Response("{}", { status: 403 }));
    await expect(makeStudioPhoto({ source: jpeg("s") }, { apiKey: "k", fetch })).rejects.toThrow(
      new StudioPhotoError("AI kaliti noto'g'ri yoki faol emas"),
    );
  });

  it("explains a reply without an image", async () => {
    const fetch = vi.fn(async () => new Response(JSON.stringify({ steps: [] }), { status: 200 }));
    await expect(makeStudioPhoto({ source: jpeg("s") }, { apiKey: "k", fetch })).rejects.toThrow(
      "AI rasm qaytarmadi. Boshqa rasm bilan urinib ko'ring.",
    );
  });
});
