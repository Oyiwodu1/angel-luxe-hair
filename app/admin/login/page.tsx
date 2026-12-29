"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowRight, Eye, EyeOff, LockKeyhole } from "lucide-react";
import "../admin/admin.css";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email,setEmail] = useState("");
  const [password,setPassword] = useState("");
  const [showPassword,setShowPassword] = useState(false);
  const [busy,setBusy] = useState(false);
  const [error,setError] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setError("");
    try {
      const response = await fetch("/api/auth/login",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({email,password})});
      const data = await response.json();
      if(!response.ok) throw new Error(data.error || "Unable to sign in.");
      if(data.user?.role !== "ADMIN") {
        await fetch("/api/auth/logout",{method:"POST"});
        throw new Error("This account does not have store administrator access.");
      }
      router.replace("/admin/content");
    } catch(e) { setError(e instanceof Error ? e.message : "Unable to sign in."); }
    finally { setBusy(false); }
  }

  return <main className="admin-login-page">
    <section className="admin-login-card">
      <Link href="/" className="admin-login-logo"><img src="/angel-luxe-logo.svg" alt="Angel Luxe Hair"/></Link>
      <span className="admin-eyebrow">PRIVATE STORE WORKSPACE</span>
      <h1>Welcome back<span>.</span></h1>
      <p>Sign in with your Angel Luxe Hair administrator account.</p>
      <form onSubmit={submit}>
        <label>Email address<input type="email" autoComplete="username" required value={email} onChange={e=>setEmail(e.target.value)} placeholder="store@example.com"/></label>
        <label>Password<div className="admin-password-wrap"><input type={showPassword?"text":"password"} autoComplete="current-password" required value={password} onChange={e=>setPassword(e.target.value)} placeholder="Enter your password"/><button type="button" onClick={()=>setShowPassword(v=>!v)} aria-label={showPassword?"Hide password":"Show password"}>{showPassword?<EyeOff size={17}/>:<Eye size={17}/>}</button></div></label>
        {error && <div className="admin-login-error">{error}</div>}
        <button className="admin-primary-btn admin-login-submit" type="submit" disabled={busy}><LockKeyhole size={15}/>{busy?"SIGNING IN…":"SIGN IN TO ADMIN"}<ArrowRight size={15}/></button>
      </form>
      <Link href="/" className="admin-login-back">← Back to the store</Link>
    </section>
  </main>;
}
