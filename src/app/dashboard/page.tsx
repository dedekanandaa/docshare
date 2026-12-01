import Link from "next/link";
import { listDocuments, type DocumentRecord } from "@/lib/documents";
import Dashboard from "./table";

export const dynamic = "force-dynamic";
export default async function DashboardPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const { q = "" } = await searchParams;
  let documents: DocumentRecord[] = [];
  let error = "";
  try { documents = await listDocuments(q.slice(0, 100)); } catch { error = "Database not ready. Configure Supabase and apply the migration to load documents."; }
  return <><div className="topline"><div className="crumb">Workspace / Documents</div><div className="avatar">DS</div></div><div className="heading-row"><div><h1>Documents</h1><p className="subtitle">Manage and share your HTML documentation.</p></div><Link className="btn btn-primary" href="/dashboard/upload">＋ Upload documentation</Link></div><div className="stats"><div className="stat"><div className="stat-label">TOTAL DOCUMENTS</div><div className="stat-value">{documents.length}</div><div className="stat-note">Stored in your workspace</div></div><div className="stat"><div className="stat-label">PUBLIC LINKS</div><div className="stat-value">{documents.filter((doc) => doc.visibility === "public").length}</div><div className="stat-note">Visible to anyone with the link</div></div><div className="stat"><div className="stat-label">UNLISTED</div><div className="stat-value">{documents.filter((doc) => doc.visibility === "unlisted").length}</div><div className="stat-note">Shared by link, not indexed</div></div></div>{error && <div className="notice">{error}</div>}<section className="panel"><div className="panel-head"><div className="panel-title">All documents <span style={{ color: "#87918c", fontWeight: 400 }}>({documents.length})</span></div><form><input className="search" type="search" name="q" placeholder="⌕  Search documents…" defaultValue={q} /></form></div><Dashboard documents={documents} /></section></>;
}
