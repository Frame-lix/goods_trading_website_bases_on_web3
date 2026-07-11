import { redirect } from "next/navigation";
import { LoginForm } from "@/components/auth/login-form";
import { getCurrentUser } from "@/lib/auth";
import type { Locale } from "@/i18n/routing";

export default async function LoginPage({ params }: { params: { locale: Locale } }) {
  const user = await getCurrentUser();

  if (user) {
    redirect(`/${params.locale}`);
  }

  return (
    <div className="container flex min-h-[calc(100vh-4rem)] items-center py-10">
      <LoginForm locale={params.locale} />
    </div>
  );
}
