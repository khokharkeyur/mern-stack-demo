"use client";

import { ArrowRight, CheckCircle2 } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { apiErrorMessage, userApi } from "../lib/api";

export function UserForm({ mode }) {
  const registration = mode === "register";
  const [user, setUser] = useState(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event) {
    event.preventDefault();
    const form = event.currentTarget;
    setBusy(true);
    setError("");
    try {
      const response = await userApi[mode](Object.fromEntries(new FormData(form)));
      form.reset();
      setUser(response.user);
    } catch (error) {
      setError(apiErrorMessage(error));
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="mx-auto max-w-md px-4 py-12 sm:py-20">
      <section className="panel p-6 sm:p-8">
        <h1 className="text-3xl font-bold tracking-tight">{registration ? "Create an account" : "Log in"}</h1>
        {user ? (
          <div className="mt-5">
            <p role="status" className="flex items-center gap-2 rounded-lg bg-mint p-3 text-sm text-pine">
              <CheckCircle2 size={18} className="shrink-0" aria-hidden />
              {registration ? "Your account was created." : `Login successful. Welcome, ${user.name}.`}
            </p>
            <Link className="button primary mt-5 w-full" href={registration ? "/login" : "/products"}>
              {registration ? "Go to log in" : "View products"} <ArrowRight size={16} aria-hidden />
            </Link>
          </div>
        ) : (
          <>
            <form onSubmit={submit} className="mt-6">
              <fieldset disabled={busy} className="grid gap-4">
                {registration && <label className="text-sm font-semibold">Name
                  <input name="name" autoComplete="name" maxLength={100} required className="field" />
                </label>}
                <label className="text-sm font-semibold">Email
                  <input name="email" type="email" autoComplete="email" maxLength={254} required className="field" />
                </label>
                <label className="text-sm font-semibold">Password
                  <input name="password" type="password" autoComplete={registration ? "new-password" : "current-password"}
                    minLength={8} maxLength={128} required className="field"
                    aria-describedby={registration ? "password-help" : undefined} />
                  {registration && <span id="password-help" className="mt-1.5 block text-xs font-normal text-muted">Use at least 8 characters.</span>}
                </label>
                {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
                <button type="submit" className="button primary">
                  {busy ? "Submitting…" : registration ? "Register" : "Log in"} <ArrowRight size={16} aria-hidden />
                </button>
              </fieldset>
            </form>
            <p className="mt-5 text-center text-sm text-muted">
              {registration ? "Already have an account? " : "Need an account? "}
              <Link href={registration ? "/login" : "/register"} className="font-semibold text-pine underline underline-offset-4">
                {registration ? "Log in" : "Register"}
              </Link>
            </p>
          </>
        )}
      </section>
    </main>
  );
}
