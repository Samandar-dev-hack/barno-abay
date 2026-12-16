"use client";

import { useRouter } from "next/navigation";
import {
  deleteProductAction,
  saveProductAction,
  uploadImageAction,
  uploadRailImageAction,
} from "@/app/admin/(panel)/mahsulotlar/actions";
import type { Category, ImageRef, Product } from "@/lib/domain/types";
import { makeHangerCutout } from "@/lib/images/cutout";
import { resizeImage } from "@/lib/images/resize";
import { ConfirmButton } from "./ConfirmButton";
import { ProductForm } from "./ProductForm";

async function upload(file: File): Promise<ImageRef> {
  const full = await resizeImage(file, 1600);
  const thumb = await resizeImage(file, 600);
  const ext = full.type === "image/webp" ? "webp" : full.type === "image/jpeg" ? "jpg" : "png";
  const fd = new FormData();
  fd.set("full", full, `full.${ext}`);
  fd.set("thumb", thumb, `thumb.${ext}`);
  return uploadImageAction(fd);
}

async function makeRailImage(source: Blob | string): Promise<string> {
  const blob = typeof source === "string" ? await (await fetch(source)).blob() : source;
  const cut = await makeHangerCutout(blob);
  const fd = new FormData();
  fd.set("file", cut, cut.type === "image/webp" ? "rail.webp" : "rail.png");
  return uploadRailImageAction(fd);
}

export function ProductEditor({ product, categories }: { product: Product | null; categories: Category[] }) {
  const router = useRouter();
  return (
    <ProductForm
      product={product}
      categories={categories}
      upload={upload}
      makeRailImage={makeRailImage}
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
