import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { walletAddressSchema } from "@/lib/validations";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = walletAddressSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid wallet address", issues: parsed.error.flatten() }, { status: 400 });
    }

    const nonce = crypto.randomUUID();
    const expiresAt = new Date(Date.now() + 5 * 60 * 1000);
    const user = await prisma.user.findUnique({
      where: { walletAddress: parsed.data.address },
      select: { id: true }
    });
    const message = [
      "Sign in to ChainMarket / 链上集市",
      "",
      "This signature proves wallet ownership and does not trigger a blockchain transaction.",
      "",
      `Address: ${parsed.data.address}`,
      `Nonce: ${nonce}`,
      `Expires: ${expiresAt.toISOString()}`
    ].join("\n");

    await prisma.walletNonce.create({
      data: {
        address: parsed.data.address,
        nonce,
        message,
        expiresAt,
        userId: user?.id
      }
    });

    return NextResponse.json({
      nonce,
      message,
      expiresAt: expiresAt.toISOString()
    });
  } catch (error) {
    console.error("WALLET_NONCE_ERROR", error);
    return NextResponse.json({ error: "Unable to create wallet nonce" }, { status: 500 });
  }
}
