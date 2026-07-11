import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { Badge } from "@/components/ui/badge";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { conversationInclude, serializeConversation } from "@/lib/social";
import { getInitials } from "@/lib/utils";
import type { Locale } from "@/i18n/routing";

export const dynamic = "force-dynamic";

export default async function MessagesPage({ params }: { params: { locale: Locale } }) {
  const locale = params.locale;
  const user = await getCurrentUser();

  if (!user) {
    redirect(`/${locale}/login`);
  }

  const t = await getTranslations({ locale, namespace: "messages" });
  const conversations = await prisma.conversation.findMany({
    where: {
      OR: [{ participantAId: user.id }, { participantBId: user.id }]
    },
    include: conversationInclude(user.id),
    orderBy: { lastMessageAt: "desc" }
  });
  const serialized = conversations.map((conversation) => serializeConversation(conversation, user.id));

  return (
    <div className="container py-8">
      <div className="mb-6">
        <h1 className="text-3xl font-bold">{t("title")}</h1>
        <p className="mt-2 text-sm text-muted-foreground">{t("subtitle")}</p>
      </div>
      {serialized.length > 0 ? (
        <div className="space-y-3">
          {serialized.map((conversation) => (
            <Link
              key={conversation.id}
              href={`/${locale}/messages/${conversation.id}`}
              className="grid gap-3 rounded-lg border bg-card p-4 shadow-sm transition hover:border-primary sm:grid-cols-[56px_1fr_auto]"
            >
              <div className="flex h-14 w-14 items-center justify-center overflow-hidden rounded-lg bg-slate-950 font-bold text-white">
                {conversation.product?.image ? (
                  <Image src={conversation.product.image.url} alt={conversation.product.image.alt || ""} width={56} height={56} className="h-full w-full object-cover" />
                ) : (
                  getInitials(conversation.otherParticipant.name || conversation.otherParticipant.email)
                )}
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <p className="truncate font-semibold">{conversation.otherParticipant.name || conversation.otherParticipant.email}</p>
                  {conversation.unreadCount > 0 ? <Badge variant="warm">{conversation.unreadCount}</Badge> : null}
                </div>
                <p className="mt-1 truncate text-sm text-muted-foreground">{conversation.product?.title || t("generalChat")}</p>
                <p className="mt-1 truncate text-sm">{conversation.lastMessage?.body || t("emptyLastMessage")}</p>
              </div>
              <time className="text-xs text-muted-foreground sm:text-right">
                {new Intl.DateTimeFormat(locale === "zh" ? "zh-CN" : "en-US", { dateStyle: "short" }).format(new Date(conversation.lastMessageAt))}
              </time>
            </Link>
          ))}
        </div>
      ) : (
        <div className="rounded-lg border border-dashed bg-card p-10 text-center">
          <h3 className="text-lg font-semibold">{t("emptyTitle")}</h3>
          <p className="mt-2 text-sm text-muted-foreground">{t("emptyBody")}</p>
        </div>
      )}
    </div>
  );
}
