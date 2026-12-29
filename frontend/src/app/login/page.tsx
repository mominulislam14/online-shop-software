"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

import { useAuth } from "@/context/AuthContext";
import { useShopSettings } from "@/context/ShopSettingsContext";

export default function LoginPage() {
  const shopConfig = useShopSettings();
  const router = useRouter();
  const { login, signup } = useAuth();
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      if (mode === "login") await login(username, password);
      else await signup(username, email, password);
      router.push("/orders");
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : "Something went wrong. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="content-shell shop-page account-page">
      <section aria-labelledby="account-title" className="account-card">
        <div aria-hidden="true" className="account-card-mark">{shopConfig.name.trim().charAt(0).toUpperCase()}</div>
        <p className="eyebrow">Welcome to {shopConfig.name}</p>
        <h1 id="account-title">{mode === "login" ? "Good to see you again." : "Make yourself at home."}</h1>
        <p className="account-intro">{mode === "login" ? "Sign in to keep up with your orders and favorite finds." : "Create an account to follow your orders and shop with ease."}</p>

        <form className="account-form" onSubmit={handleSubmit}>
          <label className="form-field">
            <span>Username</span>
            <input autoComplete="username" required value={username} onChange={(event) => setUsername(event.target.value)} />
          </label>
          {mode === "signup" ? (
            <label className="form-field">
              <span>Email address</span>
              <input autoComplete="email" required type="email" value={email} onChange={(event) => setEmail(event.target.value)} />
            </label>
          ) : null}
          <label className="form-field">
            <span>Password</span>
            <input autoComplete={mode === "login" ? "current-password" : "new-password"} required type="password" value={password} onChange={(event) => setPassword(event.target.value)} />
          </label>
          {error ? <p aria-live="polite" className="form-error">{error}</p> : null}
          <button className="button button-green account-submit" disabled={submitting} type="submit">
            {submitting ? "Please wait..." : mode === "login" ? "Login" : "Create account"}
            <span aria-hidden="true">→</span>
          </button>
        </form>

        <p className="account-switch">
          {mode === "login" ? "New to the store?" : "Already have an account?"}{" "}
          <button onClick={() => { setMode(mode === "login" ? "signup" : "login"); setError(""); }} type="button">
            {mode === "login" ? "Create an account" : "Login"}
          </button>
        </p>
        <Link className="account-back-link" href="/">Back to shopping</Link>
      </section>
    </main>
  );
}
