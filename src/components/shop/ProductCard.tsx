import Link from "next/link";
import { mainImage, productAvailable } from "@/lib/domain/stock";
import type { Product } from "@/lib/domain/types";
import { formatSom } from "@/lib/format";

export function ProductCard({ product, eager = false }: { product: Product; eager?: boolean }) {
  const img = mainImage(product);
  const available = productAvailable(product);
  return (
    <Link href={`/abaya/${product.slug}`} className="group block">
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-b from-surface to-[#f1eadf]">
        {img && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={img.thumbUrl}
            alt={product.name}
            loading={eager ? "eager" : "lazy"}
            className="aspect-[4/5] w-full object-contain p-3 transition duration-500 group-hover:scale-[1.04]"
          />
        )}
        <div className="absolute top-3 left-3 flex gap-1.5">
          {product.oldPrice && available && (
            <span className="rounded-full bg-gold-deep px-2.5 py-1 text-[11px] font-semibold text-bg">
              −{Math.round((1 - product.price / product.oldPrice) * 100)}%
            </span>
          )}
          {!available && <span className="rounded-full bg-ink px-2.5 py-1 text-[11px] font-semibold text-bg">Tugadi</span>}
        </div>
        {product.colors.length > 1 && (
          <div className="absolute right-3 bottom-3 flex -space-x-1" aria-label={`${product.colors.length} xil rang`}>
            {product.colors.map((c) => (
              <span key={c.id} className="h-4 w-4 rounded-full border-2 border-surface" style={{ background: c.hex }} />
            ))}
          </div>
        )}
      </div>
      <div className="mt-3 px-1">
        <p className="text-sm leading-snug">{product.name}</p>
        <p className="mt-1 flex flex-wrap items-baseline gap-x-2 text-sm">
          <span className="font-semibold whitespace-nowrap">{formatSom(product.price)}</span>
          {product.oldPrice && <s className="text-xs whitespace-nowrap text-muted">{formatSom(product.oldPrice)}</s>}
        </p>
      </div>
    </Link>
  );
}
