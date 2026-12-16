import { AdminNav } from "@/components/admin/AdminNav";
import { requireAdmin } from "@/lib/auth/current-admin";

export const dynamic = "force-dynamic";

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  await requireAdmin();
  return (
    <div className="flex min-h-svh">
      <AdminNav />
      <div className="min-w-0 flex-1 px-4 pt-6 pb-28 sm:px-8 md:pb-12">{children}</div>
    </div>
  );
}
