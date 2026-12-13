import { useState } from "react";
import { ArrowRight, Eye, EyeOff, MessageCircle, LockKeyhole, Mail } from "lucide-react";
import { createUserWithEmailAndPassword, signInWithEmailAndPassword } from "firebase/auth";
import { auth } from "../firebase.js";

export default function AuthScreen() {
  const [signup, setSignup] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event) {
    event.preventDefault();
    setError("");
    setBusy(true);
    const form = new FormData(event.currentTarget);
    try {
      const email = form.get("email");
      const password = form.get("password");
      if (signup) await createUserWithEmailAndPassword(auth, email, password);
      else await signInWithEmailAndPassword(auth, email, password);
    } catch (authError) {
      setError(authError.code?.replace("auth/", "").replaceAll("-", " ") || "Unable to authenticate");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="auth-page">
      <div className="auth-orbit auth-orbit-one" />
      <div className="auth-orbit auth-orbit-two" />
      <a className="wordmark auth-wordmark" href="#" aria-label="Chatt AI home">
        <span className="brand-mark"><MessageCircle size={17} /></span> chatt<span className="wordmark-ai">.ai</span>
      </a>
      <section className="auth-layout">
        <div className="auth-card glass-panel">
          <h2>{signup ? "Create your account" : "Sign in"}</h2>
          <form onSubmit={submit} className="auth-form">
            <label htmlFor="auth-email">Email address</label>
            <div className="auth-input-wrap"><Mail size={17} /><input id="auth-email" name="email" type="email" placeholder="you@example.com" autoComplete="email" required /></div>
            <label htmlFor="auth-password">Password</label>
            <div className="auth-input-wrap">
              <LockKeyhole size={17} />
              <input id="auth-password" name="password" type={showPassword ? "text" : "password"} placeholder="At least 6 characters" autoComplete={signup ? "new-password" : "current-password"} minLength={6} required />
              <button className="icon-button password-toggle" type="button" aria-label={showPassword ? "Hide password" : "Show password"} onClick={() => setShowPassword(!showPassword)}>{showPassword ? <EyeOff size={17} /> : <Eye size={17} />}</button>
            </div>
            {error && <p className="form-error" role="alert">{error}</p>}
            <button className="primary-button auth-submit" type="submit" disabled={busy}>
              {busy ? "One moment..." : signup ? "Create account" : "Sign in"} <ArrowRight size={17} />
            </button>
          </form>
          <p className="auth-switch">{signup ? "Already have an account?" : "New to Chatt?"}{" "}
            <button type="button" onClick={() => { setSignup(!signup); setError(""); }}>{signup ? "Sign in" : "Create an account"}</button>
          </p>
        </div>
      </section>
    </main>
  );
}
