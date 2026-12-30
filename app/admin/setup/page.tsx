"use client";

import { useState } from "react";
import Link from "next/link";
import { LockKeyhole, ArrowRight } from "lucide-react";
import "../admin.css";

export default function AdminSetupPage() {
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [failed, setFailed] = useState(false);

  async function createAdmin() {
    setBusy(true);
    setMessage("");
    setFailed(false);
    try {
      const response = await fetch("/api/admin/bootstrap", { method: "POST" });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Administrator setup failed.");
      setMessage("Your administrator account is ready. You can now sign in.");
    } catch (error) {
      setFailed(true);
      setMessage(error instanceof Error ? error.message : "Administrator setup failed.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="admin-login-page">
      <section className="admin-login-card">
        <Link href="/" className="admin-login-logo"><img src="/angel-luxe-logo.svg" alt="Angeluxe Hair" /></Link>
        <span className="admin-eyebrow">PRIVATE STORE WORKSPACE</span>
        <h1>Set up admin<span>.</span></h1>
        <p>This one-time step creates the first Angeluxe Hair administrator using the credentials configured securely in Vercel.</p>
        {message && <div className={failed ? "admin-login-error" : "admin-login-success"} role="status">{message}</div>}
        {!message.startsWith("Your administrator account is ready") && (
          <button className="admin-primary-btn admin-login-submit" type="button" disabled={busy} onClick={createAdmin}>
            <LockKeyhole size={15} />{busy ? "SETTING UP…" : "CREATE ADMIN ACCOUNT"}<ArrowRight size={15} />
          </button>
        )}
        {message.startsWith("Your administrator account is ready") && (
          <Link className="admin-primary-btn admin-login-submit" href="/admin/login">GO TO ADMIN LOGIN <ArrowRight size={15} /></Link>
        )}
        <Link href="/" className="admin-login-back">← Back to the store</Link>
      </section>
    </main>
  );
}
