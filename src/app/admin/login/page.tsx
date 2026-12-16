import { redirect } from "next/navigation";
import { LoginForm } from "@/components/admin/LoginForm";
import { currentAdmin } from "@/lib/auth/current-admin";

export const dynamic = "force-dynamic";

export default async function LoginPage() {
  if (await currentAdmin()) redirect("/admin/buyurtmalar");
  return (
    <div className="flex min-h-svh items-center justify-center px-4">
      <div className="w-full max-w-sm">
        <p className="text-center font-serif text-3xl">
          Abays <span className="italic text-gold-deep">by</span> Barno
        </p>
        <p className="mt-1 text-center text-sm text-muted">Boshqaruv paneli</p>
        <LoginForm />
      </div>
    </div>
  );
}
