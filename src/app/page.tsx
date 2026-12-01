import Link from "next/link";
import { redirect } from "next/navigation";
import { currentAdmin } from "@/lib/auth";

export default async function Home() {
  if (await currentAdmin()) redirect("/dashboard");
  return <main style={{ maxWidth: 560, margin: "12vh auto", padding: 24 }}><div className="brand"><span className="brand-mark">D</span>DocShare</div><h1 style={{ marginTop: 56 }}>Share documentation, simply.</h1><p className="subtitle">Host HTML reports and guides behind stable share links. Each document opens in an isolated viewer.</p><Link className="btn btn-primary" style={{ marginTop: 25 }} href="/login">Administrator sign in</Link></main>;
}
