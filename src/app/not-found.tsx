import Link from "next/link";

export default function NotFound() {
  return <main style={{ textAlign: "center", padding: "18vh 20px" }}><div className="brand" style={{ justifyContent: "center" }}><span className="brand-mark">D</span>DocShare</div><h1 style={{ marginTop: 55 }}>Document not found</h1><p className="subtitle">This link may be incorrect, or the document may have been removed.</p><Link href="/" className="btn btn-secondary" style={{ marginTop: 22 }}>Go home</Link></main>;
}
