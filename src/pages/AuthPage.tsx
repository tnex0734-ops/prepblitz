import { motion, useReducedMotion } from "framer-motion";
import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { ArrowRight, Eye, EyeOff, Loader2, Mail, ShieldCheck, Zap } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable/index";
import { rememberAuthDestination, safeAuthDestination } from "@/lib/authNavigation";
import BlitzButton from "@/components/BlitzButton";
import authBackdrop from "@/assets/auth-backdrop.jpg";

type Mode = "login" | "signup" | "forgot";

export default function AuthPage() {
  const [mode, setMode] = useState<Mode>("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [busy, setBusy] = useState<"email" | "google" | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [params] = useSearchParams();
  const reducedMotion = useReducedMotion();
  const returnUrl = safeAuthDestination(params.get("returnUrl"));

  const changeMode = (next: Mode) => {
    setMode(next);
    setError("");
    setNotice("");
    setPassword("");
    setShowPassword(false);
  };

  const handleAuth = async (event: React.FormEvent) => {
    event.preventDefault();
    if (busy) return;
    setBusy("email");
    setError("");
    setNotice("");
    try {
      if (mode === "forgot") {
        const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
          redirectTo: `${window.location.origin}/reset-password`,
        });
        if (error) throw error;
        setNotice("If an account exists for this email, a password reset link is on its way.");
      } else if (mode === "login") {
        rememberAuthDestination(returnUrl);
        const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
        if (error) throw error;
        // The central auth listener handles navigation once the session exists.
      } else {
        rememberAuthDestination(returnUrl);
        const { error } = await supabase.auth.signUp({
          email: email.trim(), password,
          options: { data: { full_name: name.trim() }, emailRedirectTo: window.location.origin },
        });
        if (error) throw error;
        setNotice("Check your inbox to confirm your email. Then you’re ready to blitz.");
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : "Please try again in a moment.";
      setError(/fetch|network/i.test(message)
        ? "We couldn’t connect. Check your connection and try again."
        : /invalid login/i.test(message) ? "That email and password don’t match. Please try again." : message);
    } finally { setBusy(null); }
  };

  const handleGoogle = async () => {
    if (busy) return;
    setBusy("google");
    setError("");
    setNotice("");
    rememberAuthDestination(returnUrl);
    try {
      const result = await lovable.auth.signInWithOAuth("google", {
        redirect_uri: window.location.origin,
        extraParams: { prompt: "select_account" },
      });
      if (result.error) throw result.error;
      if (result.redirected) return;
      // Session delivery, not the popup result, is the navigation authority.
    } catch {
      setError("Google sign-in didn’t finish. Please try again and allow the sign-in window.");
    } finally { setBusy(null); }
  };

  const inputClass = "h-12 w-full rounded-lg border border-border bg-background px-3.5 text-base text-foreground outline-none placeholder:text-muted-foreground focus:border-primary focus:ring-2 focus:ring-ring/20 transition-colors";

  return (
    <main className="relative isolate min-h-screen overflow-hidden bg-background">
      <img src={authBackdrop} alt="" width={1536} height={1024}
        className="pointer-events-none absolute inset-0 -z-10 h-full w-full object-cover opacity-[0.08] dark:opacity-80" />
      <div className="mx-auto flex min-h-screen max-w-6xl flex-col px-5 py-7 sm:px-10">
        <header className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5 text-foreground">
            <Zap strokeWidth={1.5} className="h-6 w-6 text-primary" />
            <span className="font-sans text-xl font-extrabold">PrepBlitz<span className="text-primary">.</span></span>
          </div>
          <span className="hidden font-mono text-xs text-muted-foreground sm:block">YOUR NEXT CHAPTER</span>
        </header>

        <div className="flex flex-1 items-center justify-center py-10 lg:justify-end">
          <motion.section initial={reducedMotion ? false : { opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, ease: [0.25, 0.46, 0.45, 0.94] }}
            className="w-full max-w-[440px] border-y border-border bg-background/95 py-8 sm:px-7 lg:mr-5">
            <div className="mb-8">
              <div className="mb-4 flex items-center gap-2 font-mono text-xs text-primary">
                <span className="h-px w-5 bg-primary" />
                {mode === "signup" ? "START SOMETHING GREAT" : mode === "forgot" ? "LET’S GET YOU BACK" : "BACK IN YOUR ELEMENT"}
              </div>
              <h1 className="font-sans text-4xl font-extrabold leading-tight tracking-normal text-foreground">
                {mode === "signup" ? "Your PrepBlitz\nstarts here." : mode === "forgot" ? "Fresh start." : "Welcome back."}
              </h1>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                {mode === "signup" ? "Less overwhelm. More momentum." : mode === "forgot" ? "We’ll send you a link to reset your password." : "Pick up where you left off."}
              </p>
            </div>

            {mode !== "forgot" && (
              <>
                <div className="mb-6 grid grid-cols-2 border-b border-border" role="tablist" aria-label="Account access">
                  {(["login", "signup"] as const).map((value) => (
                    <BlitzButton key={value} variant="ghost" role="tab" aria-selected={mode === value}
                      onClick={() => changeMode(value)} disabled={!!busy}
                      className={`rounded-none border-b-2 py-3 text-sm ${mode === value ? "border-primary text-foreground" : "border-transparent text-muted-foreground"}`}>
                      {value === "login" ? "Sign in" : "Create account"}
                    </BlitzButton>
                  ))}
                </div>
                <BlitzButton type="button" variant="secondary" fullWidth onClick={handleGoogle} disabled={!!busy}
                  className="h-12 rounded-lg border border-border text-sm font-semibold">
                  {busy === "google" ? <Loader2 strokeWidth={1.5} className="h-5 w-5 animate-spin" /> : <span className="font-sans text-lg font-bold" aria-hidden="true">G</span>}
                  {busy === "google" ? "Connecting to Google…" : "Continue with Google"}
                </BlitzButton>
                <div className="my-6 flex items-center gap-4 text-xs text-muted-foreground">
                  <span className="h-px flex-1 bg-border" />or with email<span className="h-px flex-1 bg-border" />
                </div>
              </>
            )}

            <form onSubmit={handleAuth} className="space-y-4">
              {mode === "signup" && (
                <div className="space-y-2">
                  <label htmlFor="auth-name" className="text-sm font-medium">Your name</label>
                  <input id="auth-name" type="text" autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} placeholder="What should we call you?" className={inputClass} disabled={!!busy} />
                </div>
              )}
              <div className="space-y-2">
                <label htmlFor="auth-email" className="text-sm font-medium">Email</label>
                <input id="auth-email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} required placeholder="you@example.com" className={inputClass} disabled={!!busy} />
              </div>
              {mode !== "forgot" && (
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <label htmlFor="auth-password" className="text-sm font-medium">Password</label>
                    {mode === "login" && <BlitzButton type="button" variant="ghost" size="sm" onClick={() => changeMode("forgot")} disabled={!!busy} className="p-0 text-xs text-muted-foreground">Forgot password?</BlitzButton>}
                  </div>
                  <div className="relative">
                    <input id="auth-password" type={showPassword ? "text" : "password"} autoComplete={mode === "login" ? "current-password" : "new-password"} value={password} onChange={(e) => setPassword(e.target.value)} required minLength={6} placeholder={mode === "signup" ? "At least 6 characters" : "Your password"} className={`${inputClass} pr-12`} disabled={!!busy} />
                    <BlitzButton type="button" variant="ghost" size="sm" aria-label={showPassword ? "Hide password" : "Show password"} title={showPassword ? "Hide password" : "Show password"} onClick={() => setShowPassword(!showPassword)} className="absolute right-1 top-1 h-10 w-10 p-0 text-muted-foreground">
                      {showPassword ? <EyeOff strokeWidth={1.5} size={18} /> : <Eye strokeWidth={1.5} size={18} />}
                    </BlitzButton>
                  </div>
                </div>
              )}
              {error && <p role="alert" className="rounded-lg border border-destructive/30 bg-destructive/10 p-3 text-sm leading-relaxed text-foreground">{error}</p>}
              {notice && <div role="status" className="flex gap-3 rounded-lg border border-primary/25 bg-primary/5 p-3 text-sm leading-relaxed text-foreground"><Mail size={20} strokeWidth={1.5} className="mt-0.5 shrink-0 text-primary" /><p>{notice}</p></div>}
              <BlitzButton type="submit" fullWidth disabled={!!busy} className="h-12 rounded-lg text-sm font-semibold !text-primary-foreground">
                {busy === "email" ? <Loader2 size={18} strokeWidth={1.5} className="animate-spin" /> : null}
                {busy === "email" ? "One moment…" : mode === "forgot" ? "Send reset link" : mode === "signup" ? "Create my account" : "Let’s blitz"}
                {!busy && <ArrowRight size={18} strokeWidth={1.5} />}
              </BlitzButton>
            </form>
            {mode === "forgot" && <BlitzButton variant="ghost" fullWidth onClick={() => changeMode("login")} className="mt-3 text-sm">Back to sign in</BlitzButton>}
            <div className="mt-7 flex items-center justify-center gap-2 text-xs text-muted-foreground"><ShieldCheck size={15} strokeWidth={1.5} />Your study space. Securely yours.</div>
          </motion.section>
        </div>
        <footer className="flex items-center justify-between gap-4 border-t border-border pt-5 text-xs text-muted-foreground">
          <span>PrepBlitz — make it click.</span><span className="font-mono">ONE SESSION AT A TIME</span>
        </footer>
      </div>
    </main>
  );
}
