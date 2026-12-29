import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes, useLocation, Navigate } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AnimatePresence, motion } from "framer-motion";
import { SessionProvider } from "@/contexts/SessionContext";
import AppLayout from "@/components/AppLayout";
import HomeDashboard from "@/pages/HomeDashboard";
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
          <Route path="/learn" element={<Navigate to="/tools" replace />} />
          <Route path="/auth" element={<Navigate to="/" replace />} />
          <Route path="/reset-password" element={<Navigate to="/" replace />} />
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

const App = () => {
  // Theme is applied synchronously in index.html to prevent flash.
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <SessionProvider>
            <AppLayout>
              <AnimatedRoutes />
            </AppLayout>
          </SessionProvider>
        </BrowserRouter>
      </TooltipProvider>
    </QueryClientProvider>
  );
};

export default App;
