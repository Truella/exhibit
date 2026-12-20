"use client";

import { useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";
import { cloudRequest } from "../services/cloud-client";
import styles from "./studio.module.css";

export function CloudAccount({ children, signedIn }: { signedIn: boolean; children: ReactNode }) {
  const router = useRouter();
  const [registration, setRegistration] = useState(false);
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);

  async function authenticate(form: HTMLFormElement) {
    setBusy(true);
    setStatus("");
    const fields = new FormData(form);
    try {
      const result = await cloudRequest("auth/" + (registration ? "sign-up" : "sign-in"), "POST", {
        email: String(fields.get("email")), password: String(fields.get("password")),
        ...(registration ? { name: String(fields.get("name")) } : {}),
      });
      if (result && typeof result === "object" && "status" in result && result.status === "verify-email") {
        setRegistration(false);
        form.reset();
        setStatus("Check your inbox to verify your email, then sign in.");
      } else window.location.reload();
    } catch (error) { setStatus(error instanceof Error ? error.message : "Could not sign in."); }
    finally { setBusy(false); }
  }

  if (signedIn) return <div>
    <div className="bg-[#f2ebe1] px-4 pt-4"><button onClick={async () => {
      if (!window.confirm("Sign out? Any unsaved edits will be lost.")) return;
      try { await cloudRequest("auth/sign-out", "POST", {}); router.replace("/studio"); router.refresh(); }
      catch (error) { setStatus(error instanceof Error ? error.message : "Could not sign out."); }
    }}>Sign out</button>{status && <p role="alert">{status}</p>}</div>
    {children}
  </div>;

  return <main className={styles.page}>
    <h1>{registration ? "Create your account" : "Sign in to Exhibit"}</h1>
    <form className={styles.panel} onSubmit={(event) => { event.preventDefault(); void authenticate(event.currentTarget); }}>
      {registration && <label>Name<input name="name" autoComplete="name" required maxLength={100} /></label>}
      <label>Email<input name="email" type="email" autoComplete="email" required /></label>
      <label>Password<input name="password" type="password" required minLength={registration ? 8 : 1}
        maxLength={128} autoComplete={registration ? "new-password" : "current-password"} /></label>
      <div className={styles.actions}>
        <button disabled={busy}>{registration ? "Create account" : "Sign in"}</button>
        <button type="button" disabled={busy} onClick={() => { setRegistration(!registration); setStatus(""); }}>
          {registration ? "Use an existing account" : "Create an account"}
        </button>
      </div>
      {status && <p role="status">{status}</p>}
    </form>
  </main>;
}
