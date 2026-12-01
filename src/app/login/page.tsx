import { redirect } from "next/navigation";
import { currentAdmin } from "@/lib/auth";
import LoginForm from "./form";

export default async function LoginPage() {
  if (await currentAdmin()) redirect("/dashboard");
  return <main style={{ maxWidth: 430, margin: "10vh auto", padding: 24 }}><div className="brand"><span className="brand-mark">D</span>DocShare</div><section className="form-card" style={{ marginTop: 38 }}><h1 style={{ fontSize: 25 }}>Welcome back</h1><p className="subtitle">Sign in with your administrator account.</p><LoginForm /></section></main>;
}
