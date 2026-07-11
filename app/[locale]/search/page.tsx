import { redirect } from "next/navigation";
import type { Locale } from "@/i18n/routing";

export default function SearchPage({
  params,
  searchParams
}: {
  params: { locale: Locale };
  searchParams: Record<string, string | string[] | undefined>;
}) {
  const paramsString = new URLSearchParams(
    Object.entries(searchParams)
      .filter(([, value]) => typeof value === "string")
      .map(([key, value]) => [key, value as string])
  ).toString();

  redirect(`/${params.locale}/products${paramsString ? `?${paramsString}` : ""}`);
}
