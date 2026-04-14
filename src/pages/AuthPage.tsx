import { motion } from "framer-motion";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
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
        navigate("/");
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
      redirect_uri: window.location.origin,
    });

    if (result.error) {
      toast.error("Google sign in failed. Please try again.");
      return;
    }

    if (result.redirected) {
      return;
    }

    navigate("/");
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center px-4">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, ease: [0.25, 0.46, 0.45, 0.94] }}
        className="w-full max-w-sm space-y-6"
      >
        <div className="text-center">
          <h1 className="text-display-m text-primary font-bold">PrepBlitz</h1>
          <p className="text-body text-muted-foreground mt-1">
            {forgotMode ? "Reset your password" : isLogin ? "Welcome back." : "Create your account."}
          </p>
        </div>

        <form onSubmit={handleAuth} className="space-y-4">
          {!isLogin && !forgotMode && (
            <div className="space-y-1">
              <label className="text-small text-muted-foreground">Name</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full bg-card border border-border rounded-xl py-3 px-4 text-body text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring transition-shadow"
                placeholder="Your name"
              />
            </div>
          )}
          <div className="space-y-1">
            <label className="text-small text-muted-foreground">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="w-full bg-card border border-border rounded-xl py-3 px-4 text-body text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring transition-shadow"
              placeholder="you@example.com"
            />
          </div>
          {!forgotMode && (
            <div className="space-y-1">
              <label className="text-small text-muted-foreground">Password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                minLength={6}
                className="w-full bg-card border border-border rounded-xl py-3 px-4 text-body text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring transition-shadow"
                placeholder="••••••••"
              />
            </div>
          )}

          <BlitzButton type="submit" fullWidth disabled={loading}>
            {loading ? "Loading..." : forgotMode ? "Send Reset Link" : isLogin ? "Log In" : "Sign Up"}
          </BlitzButton>
        </form>

        {!forgotMode && (
          <>
            <div className="flex items-center gap-4">
              <div className="flex-1 h-px bg-border" />
              <span className="text-micro text-muted-foreground">OR</span>
              <div className="flex-1 h-px bg-border" />
            </div>
            <BlitzButton variant="secondary" fullWidth onClick={handleGoogle}>
              Continue with Google
            </BlitzButton>
          </>
        )}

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
              <>Don't have an account? <button onClick={() => setIsLogin(false)} className="text-primary hover:underline">Sign up</button></>
            ) : (
              <>Already have an account? <button onClick={() => setIsLogin(true)} className="text-primary hover:underline">Log in</button></>
            )}
          </p>
        </div>

        <p className="text-center text-micro text-muted-foreground">
          <button onClick={() => navigate("/")} className="text-primary hover:underline">Skip for now</button>
        </p>
      </motion.div>
    </div>
  );
}
