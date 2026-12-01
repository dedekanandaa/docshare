import { createHash, randomBytes, randomUUID } from "node:crypto";
import { put } from "@vercel/blob";
import { NextResponse } from "next/server";
import { currentAdmin } from "@/lib/auth";
import { supabaseAdmin } from "@/lib/supabase";
import { extractHtmlTitle, metadataSchema, validateHtmlFile } from "@/lib/validation";

export const runtime = "nodejs";
export async function POST(request: Request) {
  const user = await currentAdmin();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  try {
    const form = await request.formData();
    const file = form.get("file");
    if (!(file instanceof File)) return NextResponse.json({ error: "Choose an HTML file" }, { status: 400 });
    validateHtmlFile(file);
    const content = Buffer.from(await file.arrayBuffer());
    const html = new TextDecoder("utf-8", { fatal: true }).decode(content);
    if (!/<(?:!doctype\s+html|html|head|body)\b/i.test(html)) return NextResponse.json({ error: "File does not appear to contain HTML" }, { status: 400 });
    const data = metadataSchema.safeParse({ title: form.get("title") || extractHtmlTitle(html, file.name), description: form.get("description") || null, visibility: form.get("visibility") });
    if (!data.success) return NextResponse.json({ error: "Invalid document details" }, { status: 400 });
    if (!process.env.BLOB_READ_WRITE_TOKEN) return NextResponse.json({ error: "Blob storage is not configured" }, { status: 503 });
    const id = randomUUID();
    const slug = randomBytes(18).toString("base64url");
    const storageKey = `documents/${id}.html`;
    const safeName = file.name.replace(/[\\/\u0000-\u001f\u007f]/g, "_").slice(0, 255) || "document.html";
    const blob = await put(storageKey, content, { access: "public", contentType: "text/html; charset=utf-8", addRandomSuffix: false, cacheControlMaxAge: 0 });
    const { error } = await supabaseAdmin().from("documents").insert({ id, slug, title: data.data.title, description: data.data.description ?? null, original_filename: safeName, storage_key: storageKey, storage_url: blob.url, file_size_bytes: content.byteLength, content_sha256: createHash("sha256").update(content).digest("hex"), visibility: data.data.visibility, created_by: user.id, published_at: new Date().toISOString() });
    if (error) {
      await fetch("https://api.vercel.com/v2/blob/delete", { method: "POST", headers: { Authorization: `Bearer ${process.env.BLOB_READ_WRITE_TOKEN}`, "Content-Type": "application/json" }, body: JSON.stringify({ urls: [blob.url] }) }).catch(() => undefined);
      throw error;
    }
    const appUrl = process.env.NEXT_PUBLIC_APP_URL || new URL(request.url).origin;
    return NextResponse.json({ id, slug, url: `${appUrl}/docs/${slug}` }, { status: 201 });
  } catch (error) {
    const message = error instanceof Error && /5 MB|Empty|Choose|HTML|document details/.test(error.message) ? error.message : "Upload failed. Check storage configuration and try again.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
