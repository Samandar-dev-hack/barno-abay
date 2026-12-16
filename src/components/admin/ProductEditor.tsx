"use client";

import { useRouter } from "next/navigation";
import {
  deleteProductAction,
  saveProductAction,
  studioPhotoAction,
  uploadImageAction,
  uploadRailImageAction,
} from "@/app/admin/(panel)/mahsulotlar/actions";
import type { Category, ImageRef, Product } from "@/lib/domain/types";
import { makeHangerCutout } from "@/lib/images/cutout";
import { resizeImage } from "@/lib/images/resize";
import { ConfirmButton } from "./ConfirmButton";
import { ProductForm, type RailOptions } from "./ProductForm";
import type { StudioModel } from "./StudioPhotoPanel";

async function fetchFile(url: string, name: string) {
  const res = await fetch(url);
  if (!res.ok) throw new Error("Rasmni ochib bo'lmadi");
  const blob = await res.blob();
  return new File([blob], name, { type: blob.type });
}

async function makeStudioImage(sourceUrl: string, modelUrl: string | null): Promise<string> {
  const fd = new FormData();
  fd.set("source", await fetchFile(sourceUrl, "source"));
  if (modelUrl) fd.set("reference", await fetchFile(modelUrl, "model"));
  const r = await studioPhotoAction(fd);
  if (!r.ok) throw new Error(r.error);
  return r.image;
}

async function upload(file: File): Promise<ImageRef> {
  const full = await resizeImage(file, 1600);
  const thumb = await resizeImage(file, 600);
  const ext = full.type === "image/webp" ? "webp" : full.type === "image/jpeg" ? "jpg" : "png";
  const fd = new FormData();
  fd.set("full", full, `full.${ext}`);
  fd.set("thumb", thumb, `thumb.${ext}`);
  return uploadImageAction(fd);
}

async function makeRailImage(source: Blob | string, options?: RailOptions): Promise<string> {
  const blob = typeof source === "string" ? await (await fetch(source)).blob() : source;
  const cut = await makeHangerCutout(blob, options);
  const fd = new FormData();
  fd.set("file", cut, cut.type === "image/webp" ? "rail.webp" : "rail.png");
  return uploadRailImageAction(fd);
}

export function ProductEditor({
  product,
  categories,
  models,
}: {
  product: Product | null;
  categories: Category[];
  models: StudioModel[];
}) {
  const router = useRouter();
  return (
    <ProductForm
      product={product}
      categories={categories}
      upload={upload}
      makeRailImage={makeRailImage}
      studio={{ models, make: makeStudioImage }}
      onSave={saveProductAction}
      onSaved={(id) => {
        if (!product) router.replace(`/admin/mahsulotlar/${id}`);
        else router.refresh();
      }}
      footer={
        product && (
          <div className="mt-6 border-t border-line pt-6">
            <ConfirmButton
              message="Bu abayani o'chirasizmi? Eski buyurtmalarda u saqlanib qoladi."
              onConfirm={async () => {
                await deleteProductAction(product.id);
                router.replace("/admin/mahsulotlar");
              }}
              className="h-11 rounded-full border border-danger/50 px-5 text-sm text-danger"
            >
              Abayani o&apos;chirish
            </ConfirmButton>
          </div>
        )
      }
    />
  );
}
