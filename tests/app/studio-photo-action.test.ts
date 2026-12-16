import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const state = { admin: true };

vi.mock("@/lib/store", () => ({ getStore: () => null }));
vi.mock("@/lib/auth/current-admin", () => ({
  requireAdmin: async () => {
    if (!state.admin) throw new Error("NEXT_REDIRECT");
    return { adminId: "a1" };
  },
}));
vi.mock("next/cache", () => ({ revalidatePath: vi.fn() }));

const { studioPhotoAction } = await import("@/app/admin/(panel)/mahsulotlar/actions");

function form(files: Record<string, File>) {
  const fd = new FormData();
  for (const [k, f] of Object.entries(files)) fd.set(k, f);
  return fd;
}

const photo = () => new File(["abc"], "a.jpg", { type: "image/jpeg" });

beforeEach(() => {
  state.admin = true;
  vi.stubEnv("GEMINI_API_KEY", "k1");
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe("studioPhotoAction", () => {
  it("is for admins only", async () => {
    state.admin = false;
    await expect(studioPhotoAction(form({ source: photo() }))).rejects.toThrow("NEXT_REDIRECT");
  });

  it("says AI is not set up when the key is missing", async () => {
    vi.stubEnv("GEMINI_API_KEY", "");
    expect(await studioPhotoAction(form({ source: photo() }))).toEqual({
      ok: false,
      error: "AI sozlanmagan: serverga GEMINI_API_KEY qo'shilishi kerak",
    });
  });

  it("rejects a file that is not a photo", async () => {
    const r = await studioPhotoAction(form({ source: new File(["x"], "a.txt", { type: "text/plain" }) }));
    expect(r).toEqual({ ok: false, error: "Rasm formati yoki hajmi noto'g'ri" });
  });

  it("returns the AI photo", async () => {
    const reply = { steps: [{ type: "model_output", content: [{ type: "image", data: "QUJD" }] }] };
    const fetch = vi.fn(async () => new Response(JSON.stringify(reply), { status: 200 }));
    vi.stubGlobal("fetch", fetch);
    const r = await studioPhotoAction(form({ source: photo(), reference: photo() }));
    expect(r).toEqual({ ok: true, image: "data:image/jpeg;base64,QUJD" });
    expect(fetch).toHaveBeenCalledOnce();
  });
});
