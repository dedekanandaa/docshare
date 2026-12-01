"use client";
import { useRef, useState } from "react";

export default function UploadForm() {
  const input = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [visibility, setVisibility] = useState("unlisted");
  const [error, setError] = useState("");
  const [share, setShare] = useState("");
  const [busy, setBusy] = useState(false);
  function selectFile(selected: File | undefined) {
    if (!selected) return;
    if (!/\.html?$/i.test(selected.name)) { setError("Choose an .html or .htm file."); return; }
    if (!selected.size || selected.size > 5 * 1024 * 1024) { setError("Choose a non-empty HTML file under 5 MB."); return; }
    setFile(selected); setError("");
    if (!title) selected.text().then((text) => { const found = text.match(/<title\b[^>]*>([\s\S]*?)<\/title\s*>/i)?.[1]?.replace(/<[^>]*>/g, "").trim(); setTitle(found || selected.name.replace(/\.html?$/i, "")); });
  }
  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); if (!file) { setError("Choose a document first."); return; } setBusy(true); setError(""); setShare("");
    const data = new FormData(); data.set("file", file); data.set("title", title); data.set("description", description); data.set("visibility", visibility);
    try { const response = await fetch("/api/documents", { method: "POST", body: data }); const result = await response.json(); if (!response.ok) throw new Error(result.error || "Upload failed"); setShare(result.url); }
    catch (caught) { setError(caught instanceof Error ? caught.message : "Upload failed; retry."); }
    finally { setBusy(false); }
  }
  return <form className="form-card" onSubmit={submit}>{share && <div className="success">Document published: <a href={share} target="_blank" rel="noreferrer">{share}</a> <button type="button" className="btn btn-secondary" onClick={() => navigator.clipboard.writeText(share)}>Copy link</button></div>}<label className="drop" onDragOver={(event) => event.preventDefault()} onDrop={(event) => { event.preventDefault(); selectFile(event.dataTransfer.files[0]); }}><input ref={input} className="upload-file" type="file" accept=".html,.htm,text/html" onChange={(event) => selectFile(event.target.files?.[0])} /><span className="drop-icon">⇧</span><strong>{file ? file.name : "Drop your HTML file here"}</strong><p>{file ? `${(file.size / 1024).toFixed(0)} KB · Click to change` : "or click to browse · .html or .htm · up to 5 MB"}</p></label><div className="field"><label htmlFor="title">Document title</label><input id="title" value={title} onChange={(event) => setTitle(event.target.value)} maxLength={200} placeholder="e.g. API integration guide" required /></div><div className="field"><label htmlFor="description">Description <span style={{ color: "#89948e", fontWeight: 400 }}>· optional</span></label><textarea id="description" value={description} onChange={(event) => setDescription(event.target.value)} maxLength={1000} placeholder="A short summary of this document…" /></div><div className="field"><label htmlFor="visibility">Visibility</label><select id="visibility" value={visibility} onChange={(event) => setVisibility(event.target.value)}><option value="unlisted">Unlisted — only people with the link</option><option value="public">Public — discoverable on your site</option></select><small>Unlisted links act as bearer links. Anyone with the URL can view them.</small></div>{error && <div className="error" role="alert">{error}</div>}<div className="form-actions"><a className="btn btn-secondary" href="/dashboard">Cancel</a><button className="btn btn-primary" disabled={busy || !file}>{busy ? "Uploading…" : "Publish document"}</button></div></form>;
}
