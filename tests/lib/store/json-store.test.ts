import { mkdtemp } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { createJsonStore } from "@/lib/store/json-store";
import { runStoreContract } from "./contract";

async function make() {
  const dir = await mkdtemp(path.join(tmpdir(), "barno-"));
  return createJsonStore(path.join(dir, "db.json"), path.join(dir, "uploads"), "/uploads");
}

runStoreContract("json", make);

describe("json store files", () => {
  it("persists between instances and stores uploads", async () => {
    const dir = await mkdtemp(path.join(tmpdir(), "barno-"));
    const a = createJsonStore(path.join(dir, "db.json"), path.join(dir, "up"), "/uploads");
    await a.saveCategory({ name: "Dubay", sort: 0 });
    const url = await a.uploadImage({ name: "x.webp", type: "image/webp", bytes: new Uint8Array([1, 2, 3]) });
    expect(url).toMatch(/^\/uploads\/[0-9a-f-]+\.webp$/);
    const b = createJsonStore(path.join(dir, "db.json"), path.join(dir, "up"), "/uploads");
    expect((await b.listCategories()).map((c) => c.name)).toEqual(["Dubay"]);
  });
});
