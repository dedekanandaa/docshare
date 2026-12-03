"use client";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import type { DocumentRecord } from "@/lib/documents";

function size(bytes: number) { return bytes < 1024 * 1024 ? `${(bytes / 1024).toFixed(0)} KB` : `${(bytes / 1024 / 1024).toFixed(1)} MB`; }
export default function Dashboard({ documents }: { documents: DocumentRecord[] }) {
  const [preview, setPreview] = useState<DocumentRecord | null>(null);
  const [editing, setEditing] = useState<DocumentRecord | null>(null);
  const [toast, setToast] = useState("");
  const [busy, setBusy] = useState(false);
  const router = useRouter();
  useEffect(() => {
    if (!preview) return;
    const onKey = (event: KeyboardEvent) => { if (event.key === "Escape") setPreview(null); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [preview]);
  async function request(doc: DocumentRecord, method: string, body?: unknown) {
    const response = await fetch(`/api/documents/${doc.id}`, { method, headers: { "Content-Type": "application/json" }, body: body ? JSON.stringify(body) : undefined });
    if (!response.ok) { const result = await response.json().catch(() => ({})); throw new Error(result.error || "Request failed"); }
    return response.json().catch(() => ({}));
  }
  async function remove(doc: DocumentRecord) {
    if (!window.confirm(`Delete “${doc.title}”? This cannot be undone.`)) return;
    setBusy(true); try { await request(doc, "DELETE"); setToast("Document deleted"); router.refresh(); } catch (error) { setToast(error instanceof Error ? error.message : "Delete failed"); } finally { setBusy(false); }
  }
  async function save(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); if (!editing) return; setBusy(true);
    const values = new FormData(event.currentTarget);
    try { await request(editing, "PATCH", { title: values.get("title"), description: values.get("description"), visibility: values.get("visibility") }); setEditing(null); setToast("Changes saved"); router.refresh(); } catch (error) { setToast(error instanceof Error ? error.message : "Update failed"); } finally { setBusy(false); }
  }
  return <>{toast && <div className="success" role="status">{toast} <button className="icon-btn" onClick={() => setToast("")} style={{ float: "right" }}>×</button></div>}<div className="table-wrap"><table><thead><tr><th>Document</th><th>Uploaded</th><th>Size</th><th>Visibility</th><th>Actions</th></tr></thead><tbody>{documents.map((doc) => <tr key={doc.id}><td><div className="doc-title">{doc.title}</div><div className="filename">{doc.original_filename}</div></td><td>{new Date(doc.created_at).toLocaleDateString()}</td><td>{size(doc.file_size_bytes)}</td><td><span className={`pill ${doc.visibility === "public" ? "pill-public" : "pill-unlisted"}`}>{doc.visibility}</span></td><td><div className="actions"><button className="icon-btn" title="Preview" aria-label="Preview" onClick={() => setPreview(doc)}>◉</button><button className="icon-btn" title="Copy link" aria-label="Copy link" onClick={async () => { await navigator.clipboard.writeText(`${window.location.origin}/docs/${doc.slug}`); setToast("Share link copied"); }}>↗</button><button className="icon-btn" title="Edit" aria-label="Edit" onClick={() => setEditing(doc)}>✎</button><button className="icon-btn" title="Delete" aria-label="Delete" disabled={busy} onClick={() => remove(doc)}>×</button></div></td></tr>)}</tbody></table>{documents.length === 0 && <div className="empty"><strong>No documents yet</strong>Upload an HTML file to create your first shareable document.<br /><a className="btn btn-primary" style={{ marginTop: 15 }} href="/dashboard/upload">Upload documentation</a></div>}</div>{preview && <div className="preview" role="dialog" aria-modal="true"><div className="preview-box"><div className="preview-head"><span>{preview.title} · Preview</span><button className="icon-btn" aria-label="Close preview" onClick={() => setPreview(null)}>×</button></div><iframe title={`Preview: ${preview.title}`} src={`/api/view/${preview.slug}`} sandbox="" referrerPolicy="no-referrer" /></div></div>}{editing && <div className="modal" role="dialog" aria-modal="true"><form className="modal-card" onSubmit={save}><h2>Edit document</h2><p>Update the details shown on your share page.</p><div className="field"><label htmlFor="edit-title">Title</label><input id="edit-title" name="title" defaultValue={editing.title} maxLength={200} required /></div><div className="field"><label htmlFor="edit-description">Description</label><textarea id="edit-description" name="description" defaultValue={editing.description ?? ""} maxLength={1000} /></div><div className="field"><label htmlFor="edit-visibility">Visibility</label><select id="edit-visibility" name="visibility" defaultValue={editing.visibility}><option value="unlisted">Unlisted</option><option value="public">Public</option></select></div><div className="form-actions"><button type="button" className="btn btn-secondary" onClick={() => setEditing(null)}>Cancel</button><button className="btn btn-primary" disabled={busy}>{busy ? "Saving…" : "Save changes"}</button></div></form></div>}</>;
}
