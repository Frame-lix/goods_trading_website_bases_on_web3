import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { ChatPanel } from "@/components/chat/chat-panel";
import { Button } from "@/components/ui/button";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { getOtherParticipant, isConversationParticipant, messageInclude, serializeMessage } from "@/lib/social";
import type { Locale } from "@/i18n/routing";

export const dynamic = "force-dynamic";

export default async function ConversationPage({ params }: { params: { locale: Locale; conversationId: string } }) {
  const locale = params.locale;
  const user = await getCurrentUser();

  if (!user) {
    redirect(`/${locale}/login`);
  }

  const conversation = await prisma.conversation.findUnique({
    where: { id: params.conversationId },
    include: {
      participantA: true,
      participantB: true,
      product: true,
      order: true
    }
  });

  if (!conversation || !isConversationParticipant(conversation, user)) {
    notFound();
  }

  const messages = await prisma.message.findMany({
    where: { conversationId: conversation.id },
    include: messageInclude,
    orderBy: { createdAt: "asc" },
    take: 100
  });
  await prisma.message.updateMany({
    where: {
      conversationId: conversation.id,
      senderId: { not: user.id },
      readAt: null
    },
    data: { readAt: new Date() }
  });

  const t = await getTranslations({ locale, namespace: "messages" });
  const other = getOtherParticipant(
    {
      ...conversation,
      messages: [],
      _count: { messages: 0 }
    } as never,
    user.id
  );

  return (
    <div className="container py-8">
      <Button asChild variant="ghost" className="mb-4 gap-2">
        <Link href={`/${locale}/messages`}>
          <ArrowLeft className="h-4 w-4" />
          {t("back")}
        </Link>
      </Button>
      <div className="mb-4 rounded-lg border bg-card p-4">
        <h1 className="text-xl font-bold">{other.name || other.email}</h1>
        <p className="mt-1 text-sm text-muted-foreground">{conversation.product?.title || t("generalChat")}</p>
      </div>
      <ChatPanel
        locale={locale}
        conversationId={conversation.id}
        currentUserId={user.id}
        initialMessages={messages.map(serializeMessage)}
      />
    </div>
  );
}
