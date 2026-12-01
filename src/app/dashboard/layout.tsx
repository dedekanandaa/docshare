import Link from "next/link";
import { redirect } from "next/navigation";
import { currentAdmin } from "@/lib/auth";

export default async function DashboardLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const admin = await currentAdmin();
  if (!admin) redirect("/login");
  return <div className="shell"><aside className="sidebar"><Link className="brand" href="/dashboard"><span className="brand-mark">D</span>DocShare</Link><nav style={{ width: "100%" }}><div className="side-label">Workspace</div><Link className="nav-link active" href="/dashboard"><span className="nav-icon">▤</span>Documents</Link><Link className="nav-link" href="/dashboard/upload"><span className="nav-icon">＋</span>Upload document</Link></nav><div className="sidebar-bottom">Securely share standalone HTML reports and documentation.<br />Built for small teams.</div></aside><div className="main">{children}</div></div>;
}
