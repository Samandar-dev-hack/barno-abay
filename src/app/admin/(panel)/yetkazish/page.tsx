import type { Metadata } from "next";
import { RegionsForm } from "@/components/admin/RegionsForm";
import { getStore } from "@/lib/store";

export const metadata: Metadata = { title: "Yetkazish" };

export default async function DeliveryPage() {
  const regions = await getStore().listRegions();
  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="font-serif text-4xl">Yetkazib berish narxlari</h1>
      <p className="mt-2 text-sm text-muted">
        Mijoz buyurtma berayotganda viloyatini tanlaydi va shu narx summaga qo&apos;shiladi.
      </p>
      <RegionsForm regions={regions} />
    </div>
  );
}
