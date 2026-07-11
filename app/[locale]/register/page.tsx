import { redirect } from "next/navigation";
import { RegisterForm } from "@/components/auth/register-form";
import { getCurrentUser } from "@/lib/auth";
import type { Locale } from "@/i18n/routing";

export default async function RegisterPage({ params }: { params: { locale: Locale } }) {
  const user = await getCurrentUser();

  if (user) {
    redirect(`/${params.locale}`);
  }

  return (
    <div className="container flex min-h-[calc(100vh-4rem)] items-center py-10">
      <RegisterForm locale={params.locale} />
    </div>
  );
}
