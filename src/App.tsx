import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes, useLocation, useNavigate, Navigate } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { supabase } from "@/integrations/supabase/client";
import { SessionProvider } from "@/contexts/SessionContext";
import AppLayout from "@/components/AppLayout";
import HomeDashboard from "@/pages/HomeDashboard";
import AuthPage from "@/pages/AuthPage";
import ResetPassword from "@/pages/ResetPassword";
import QuizPage from "@/pages/QuizPage";
import ToolsPage from "@/pages/ToolsPage";
import ProfilePage from "@/pages/ProfilePage";
import SettingsPage from "@/pages/SettingsPage";
import LeaderboardPage from "@/pages/LeaderboardPage";
import SessionPage from "@/pages/SessionPage";
import NotFound from "@/pages/NotFound";
import AISummaryPage from "@/pages/tools/AISummaryPage";
import FlashcardsPage from "@/pages/tools/FlashcardsPage";
import CheatsheetPage from "@/pages/tools/CheatsheetPage";
import AdaptiveQuizPage from "@/pages/tools/AdaptiveQuizPage";
import AudiobookPage from "@/pages/tools/AudiobookPage";
import VideoSuggestionsPage from "@/pages/tools/VideoSuggestionsPage";
import VoiceAssistantPage from "@/pages/tools/VoiceAssistantPage";
import CollabSessionPage from "@/pages/tools/CollabSessionPage";
import { takeAuthDestination } from "@/lib/authNavigation";

const queryClient = new QueryClient();

const pageVariants = {
  initial: { opacity: 0, y: 8 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -8 },
};

function AnimatedRoutes() {
  const location = useLocation();

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={location.pathname}
        variants={pageVariants}
        initial="initial"
        animate="animate"
        exit="exit"
        transition={{ duration: 0.2, ease: [0.25, 0.46, 0.45, 0.94] }}
      >
        <Routes location={location}>
          <Route path="/" element={<HomeDashboard />} />
          <Route path="/learn" element={<Navigate to="/tools" replace />} />
          <Route path="/quiz" element={<QuizPage />} />
          <Route path="/tools" element={<ToolsPage />} />
          <Route path="/tools/ai-summary" element={<AISummaryPage />} />
          <Route path="/tools/flashcards" element={<FlashcardsPage />} />
          <Route path="/tools/cheatsheet" element={<CheatsheetPage />} />
          <Route path="/tools/adaptive-quiz" element={<AdaptiveQuizPage />} />
          <Route path="/tools/audiobook" element={<AudiobookPage />} />
          <Route path="/tools/video-suggestions" element={<VideoSuggestionsPage />} />
          <Route path="/tools/voice-assistant" element={<VoiceAssistantPage />} />
          <Route path="/tools/collab-session" element={<CollabSessionPage />} />
          <Route path="/session" element={<SessionPage />} />
          <Route path="/session/:sessionId" element={<SessionPage />} />
          <Route path="/profile" element={<ProfilePage />} />
          <Route path="/settings" element={<SettingsPage />} />
          <Route path="/leaderboard" element={<LeaderboardPage />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </motion.div>
    </AnimatePresence>
  );
}

function AppRoutes() {
  const [authReady, setAuthReady] = useState(false);
  const [hasSession, setHasSession] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const { data: sub } = supabase.auth.onAuthStateChange((evt, session) => {
      setHasSession(!!session);
      // Purge stale tokens if a refresh failed, so we don't loop forever.
      if (evt === "TOKEN_REFRESHED" && !session) {
        try {
          Object.keys(localStorage)
            .filter((k) => k.startsWith("sb-") && k.endsWith("-auth-token"))
            .forEach((k) => localStorage.removeItem(k));
        } catch {}
      }
    });
    supabase.auth
      .getUser()
      .then(({ data: { user } }) => {
        setHasSession(!!user);
        setAuthReady(true);
      })
      .catch(() => setAuthReady(true));
    return () => sub.subscription.unsubscribe();
  }, []);

  // Redirect logic
  useEffect(() => {
    if (!authReady) return;
    const isPublic = location.pathname === "/auth" || location.pathname === "/reset-password";
    if (!hasSession && !isPublic) {
      const ret = encodeURIComponent(location.pathname + location.search);
      navigate(`/auth?returnUrl=${ret}`, { replace: true });
    } else if (hasSession && location.pathname === "/auth") {
      navigate(takeAuthDestination(new URLSearchParams(location.search).get("returnUrl")), { replace: true });
    }
  }, [authReady, hasSession, location.pathname, location.search, navigate]);

  if (!authReady) return null;

  if (location.pathname === "/auth") {
    return (
      <Routes>
        <Route path="/auth" element={<AuthPage />} />
      </Routes>
    );
  }

  if (location.pathname === "/reset-password") {
    return (
      <Routes>
        <Route path="/reset-password" element={<ResetPassword />} />
      </Routes>
    );
  }

  if (!hasSession) return null; // redirecting

  return (
    <SessionProvider>
      <AppLayout>
        <AnimatedRoutes />
      </AppLayout>
    </SessionProvider>
  );
}

const App = () => {
  // Theme is applied synchronously in index.html to prevent flash.
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <AppRoutes />
        </BrowserRouter>
      </TooltipProvider>
    </QueryClientProvider>
  );
};

export default App;
