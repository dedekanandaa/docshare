import { notFound } from "next/navigation";
import { getDocument } from "@/lib/documents";

export const dynamic = "force-dynamic";
export const metadata = { robots: { index: false, follow: false } };
export default async function DocumentPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  let doc;
  try { doc = await getDocument(slug); } catch { return <main className="empty"><strong>Viewer unavailable</strong>Please try again later.</main>; }
  if (!doc) notFound();
  return <main style={{ height: "100dvh", display: "flex", flexDirection: "column", background: "white" }}><header style={{ borderBottom: "1px solid #e6ebe8", padding: "11px 20px", display: "flex", alignItems: "center", gap: 15, flexShrink: 0 }}><div style={{ minWidth: 0, flex: 1 }}><div style={{ font: "600 14px 'Space Grotesk'", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{doc.title}</div>{doc.description && <div style={{ fontSize: 11, color: "#75817b", marginTop: 2, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{doc.description}</div>}</div><span className={`pill ${doc.visibility === "public" ? "pill-public" : "pill-unlisted"}`}>{doc.visibility}</span></header><iframe title={doc.title} src={`/api/view/${encodeURIComponent(doc.slug)}`} sandbox="" referrerPolicy="no-referrer" style={{ width: "100%", flex: 1, border: 0 }} /></main>;
}
