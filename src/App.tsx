import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes, useLocation } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import AppLayout from "@/components/AppLayout";
import HomeDashboard from "@/pages/HomeDashboard";
import Onboarding from "@/pages/Onboarding";
import AuthPage from "@/pages/AuthPage";
import ResetPassword from "@/pages/ResetPassword";
import LearnPage from "@/pages/LearnPage";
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
          <Route path="/learn" element={<LearnPage />} />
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
  const [onboarded, setOnboarded] = useState<boolean | null>(null);
  const location = useLocation();

  useEffect(() => {
    setOnboarded(localStorage.getItem("prepblitz_onboarded") === "true");
  }, []);

  if (onboarded === null) return null;

  // Auth and reset password are standalone pages — always accessible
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

  if (!onboarded) {
    return (
      <Routes>
        <Route path="*" element={<Onboarding />} />
      </Routes>
    );
  }

  return (
    <AppLayout>
      <AnimatedRoutes />
    </AppLayout>
  );
}

const App = () => {
  useEffect(() => {
    const saved = localStorage.getItem("prepblitz_theme");
    if (saved === "light") {
      document.documentElement.classList.remove("dark");
    } else {
      document.documentElement.classList.add("dark");
    }
  }, []);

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
