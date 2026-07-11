import { getRequestConfig } from "next-intl/server";
import { notFound } from "next/navigation";
import { isLocale, locales } from "./routing";

export default getRequestConfig(async ({ requestLocale }) => {
  const locale = await requestLocale;

  if (!locale || !isLocale(locale)) {
    notFound();
  }

  return {
    locale,
    messages: (await import(`../messages/${locale}.json`)).default
  };
});

export { locales };
