import crypto from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";

export const runtime = "nodejs";

const MAX_FILES = 9;
const MAX_SIZE = 5 * 1024 * 1024;
const ACCEPTED_TYPES = new Map([
  ["image/jpeg", "jpg"],
  ["image/png", "png"],
  ["image/webp", "webp"]
]);

export async function POST(request: Request) {
  const user = await getCurrentUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const formData = await request.formData();
    const files = formData.getAll("files").filter((file): file is File => file instanceof File);

    if (files.length < 1 || files.length > MAX_FILES) {
      return NextResponse.json({ error: "Upload 1 to 9 images" }, { status: 400 });
    }

    const uploadDir = path.join(process.cwd(), "public", "uploads");
    await mkdir(uploadDir, { recursive: true });

    const uploaded = [];

    for (const file of files) {
      const extension = ACCEPTED_TYPES.get(file.type);

      if (!extension) {
        return NextResponse.json({ error: "Only jpg, png, and webp images are allowed" }, { status: 400 });
      }

      if (file.size > MAX_SIZE) {
        return NextResponse.json({ error: "Each image must be 5MB or smaller" }, { status: 400 });
      }

      const fileName = `${Date.now()}-${crypto.randomUUID()}.${extension}`;
      const bytes = Buffer.from(await file.arrayBuffer());
      await writeFile(path.join(uploadDir, fileName), bytes);
      uploaded.push({
        url: `/uploads/${fileName}`,
        alt: file.name
      });
    }

    return NextResponse.json({ files: uploaded });
  } catch (error) {
    console.error("UPLOAD_ERROR", error);
    return NextResponse.json({ error: "Unable to upload images" }, { status: 500 });
  }
}
