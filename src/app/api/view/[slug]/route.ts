import { get } from "@vercel/blob";
import { NextResponse } from "next/server";
import { getDocument } from "@/lib/documents";

export const runtime = "nodejs";
export async function GET(_request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  let doc;
  try { doc = await getDocument(slug); } catch { return new NextResponse("Viewer unavailable", { status: 503 }); }
  if (!doc) return new NextResponse("Not found", { status: 404 });
  try {
    const blob = await get(doc.storage_key, { access: "private", token: process.env.BLOB_READ_WRITE_TOKEN });
    if (!blob || blob.statusCode !== 200) return new NextResponse("Document unavailable", { status: 502 });
    const html = await new Response(blob.stream).text();
    return new NextResponse(html, { headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Content-Security-Policy": "sandbox; default-src 'none'; img-src data: https: http:; style-src 'unsafe-inline' https: http: data:; font-src data: https: http:; media-src data: https: http:;",
      "X-Content-Type-Options": "nosniff",
      "Cache-Control": "no-store",
      "Referrer-Policy": "no-referrer",
    } });
  } catch (error) {
    console.error("Document view failed:", slug, error);
    return new NextResponse("Document unavailable", { status: 502 });
  }
}
