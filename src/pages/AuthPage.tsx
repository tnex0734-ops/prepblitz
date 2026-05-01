import { motion } from "framer-motion";
import { useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable/index";
import BlitzButton from "@/components/BlitzButton";
import { toast } from "sonner";

export default function AuthPage() {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(false);
  const [forgotMode, setForgotMode] = useState(false);
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const returnUrl = params.get("returnUrl") || "/";

  const goNext = () => navigate(returnUrl, { replace: true });

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (forgotMode) {
        const { error } = await supabase.auth.resetPasswordForEmail(email, {
          redirectTo: `${window.location.origin}/reset-password`,
        });
        if (error) throw error;
        toast.success("Check your email for a reset link.");
        setForgotMode(false);
      } else if (isLogin) {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        goNext();
      } else {
        const { error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: { full_name: name },
            emailRedirectTo: window.location.origin,
          },
        });
        if (error) throw error;
        toast.success("Check your email to confirm your account.");
      }
    } catch (err: any) {
      toast.error(err.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  const handleGoogle = async () => {
    const result = await lovable.auth.signInWithOAuth("google", {
      redirect_uri: `${window.location.origin}${returnUrl}`,
    });

    if (result.error) {
      toast.error("Google sign in failed. Please try again.");
      return;
    }
    if (result.redirected) return;
    goNext();
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center px-4 py-10">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, ease: [0.25, 0.46, 0.45, 0.94] }}
        className="w-full max-w-[420px] neu-raised rounded-2xl p-7 space-y-6"
      >
        <div className="text-center space-y-1">
          <h1 className="text-display-m text-primary font-display font-black tracking-tighter">PrepBlitz</h1>
          <p className="text-small text-muted-foreground">
            {forgotMode ? "Reset your password" : isLogin ? "Welcome back." : "Create your account."}
          </p>
        </div>

        {!forgotMode && (
          <>
            <button
              type="button"
              onClick={handleGoogle}
              className="w-full h-[52px] rounded-xl bg-primary text-primary-foreground font-semibold text-body flex items-center justify-center gap-3 hover:bg-primary/90 transition-colors"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
                <path fill="currentColor" d="M21.6 12.227c0-.703-.063-1.378-.181-2.027H12v3.834h5.39a4.61 4.61 0 0 1-2 3.025v2.512h3.235c1.892-1.744 2.985-4.31 2.985-7.344Z"/>
                <path fill="currentColor" d="M12 22c2.7 0 4.964-.895 6.625-2.43l-3.236-2.51c-.896.6-2.041.954-3.389.954-2.605 0-4.81-1.76-5.598-4.123H3.064v2.595A9.997 9.997 0 0 0 12 22Z"/>
                <path fill="currentColor" d="M6.402 13.891A6.005 6.005 0 0 1 6.087 12c0-.659.114-1.298.315-1.891V7.514H3.064A9.997 9.997 0 0 0 2 12c0 1.614.386 3.14 1.064 4.486l3.338-2.595Z"/>
                <path fill="currentColor" d="M12 5.986c1.47 0 2.787.506 3.823 1.498l2.866-2.866C16.96 3.024 14.696 2 12 2A9.997 9.997 0 0 0 3.064 7.514L6.402 10.11C7.19 7.746 9.395 5.986 12 5.986Z"/>
              </svg>
              Continue with Google
            </button>

            <div className="flex items-center gap-3">
              <div className="flex-1 h-px bg-border" />
              <span className="text-micro text-muted-foreground">OR</span>
              <div className="flex-1 h-px bg-border" />
            </div>
          </>
        )}

        <form onSubmit={handleAuth} className="space-y-3">
          {!isLogin && !forgotMode && (
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full bg-secondary border border-border rounded-xl py-3 px-4 text-body text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
              placeholder="Your name"
            />
          )}
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            className="w-full bg-secondary border border-border rounded-xl py-3 px-4 text-body text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
            placeholder="you@example.com"
          />
          {!forgotMode && (
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={6}
              className="w-full bg-secondary border border-border rounded-xl py-3 px-4 text-body text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
              placeholder="Password"
            />
          )}

          <BlitzButton type="submit" fullWidth disabled={loading}>
            {loading ? "Loading..." : forgotMode ? "Send Reset Link" : isLogin ? "Sign In" : "Create Account"}
          </BlitzButton>
        </form>

        <div className="text-center space-y-2">
          {!forgotMode && isLogin && (
            <button onClick={() => setForgotMode(true)} className="text-small text-muted-foreground hover:text-foreground transition-colors">
              Forgot password?
            </button>
          )}
          <p className="text-small text-muted-foreground">
            {forgotMode ? (
              <button onClick={() => setForgotMode(false)} className="text-primary hover:underline">Back to login</button>
            ) : isLogin ? (
              <>Don't have an account?{" "}<button onClick={() => setIsLogin(false)} className="text-primary hover:underline">Create one</button></>
            ) : (
              <>Already have an account?{" "}<button onClick={() => setIsLogin(true)} className="text-primary hover:underline">Sign in</button></>
            )}
          </p>
        </div>
      </motion.div>
    </div>
  );
}
