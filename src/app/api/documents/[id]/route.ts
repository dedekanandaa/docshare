import { del } from "@vercel/blob";
import { NextResponse } from "next/server";
import { currentAdmin } from "@/lib/auth";
import { supabaseAdmin } from "@/lib/supabase";
import { metadataSchema } from "@/lib/validation";

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!await currentAdmin()) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const body = await request.json().catch(() => null);
  const parsed = metadataSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Invalid document details" }, { status: 400 });
  const { id } = await params;
  const { data, error } = await supabaseAdmin().from("documents").update({ title: parsed.data.title, description: parsed.data.description ?? null, visibility: parsed.data.visibility, updated_at: new Date().toISOString() }).eq("id", id).select("id").maybeSingle();
  if (error) return NextResponse.json({ error: "Unable to update document" }, { status: 500 });
  if (!data) return NextResponse.json({ error: "Document not found" }, { status: 404 });
  return NextResponse.json({ ok: true });
}

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!await currentAdmin()) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await params;
  const db = supabaseAdmin();
  const { data: doc, error: lookupError } = await db.from("documents").select("storage_url").eq("id", id).maybeSingle();
  if (lookupError) return NextResponse.json({ error: "Unable to find document" }, { status: 500 });
  if (!doc) return NextResponse.json({ error: "Document not found" }, { status: 404 });
  const { error: deleteError } = await db.from("documents").delete().eq("id", id);
  if (deleteError) return NextResponse.json({ error: "Unable to delete document metadata" }, { status: 500 });
  try { await del(doc.storage_url, { token: process.env.BLOB_READ_WRITE_TOKEN }); }
  catch { return NextResponse.json({ error: "Metadata deleted; stored file cleanup failed. Check server logs and storage." }, { status: 500 }); }
  return NextResponse.json({ ok: true });
}
