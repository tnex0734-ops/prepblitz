import { useState } from "react";
import { motion } from "framer-motion";
import { Mic, ArrowLeft } from "lucide-react";
import { Link } from "react-router-dom";
import ActiveSessionBanner from "@/components/ActiveSessionBanner";
import BlitzButton from "@/components/BlitzButton";
import BlitzCard from "@/components/BlitzCard";
import VoiceOverlay from "@/components/session/VoiceOverlay";
import { toast } from "@/hooks/use-toast";

export default function VoiceAssistantPage() {
  const [open, setOpen] = useState(false);
  const [lastQuery, setLastQuery] = useState<string>("");

  return (
    <div className="max-w-3xl mx-auto px-4 md:px-8 py-8 space-y-6">
      <ActiveSessionBanner toolName="Voice Assistant" />
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
        <Link to="/tools" className="inline-flex items-center gap-1.5 text-small text-muted-foreground hover:text-foreground transition-colors mb-4">
          <ArrowLeft size={16} strokeWidth={1.5} /> Back to Tools
        </Link>
        <div className="flex items-center gap-3 mb-2">
          <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
            <Mic size={20} strokeWidth={1.5} className="text-primary" />
          </div>
          <h1 className="text-display-m text-foreground">Voice Assistant</h1>
        </div>
        <p className="text-body text-muted-foreground">Ask questions with your voice and get instant answers.</p>
      </motion.div>

      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
        <BlitzCard className="flex flex-col items-center py-12">
          <motion.div
            className="w-24 h-24 rounded-full bg-primary/10 flex items-center justify-center mb-6 cursor-pointer"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setOpen(true)}
          >
            <Mic size={40} strokeWidth={1.5} className="text-primary" />
          </motion.div>
          <h3 className="text-heading font-semibold text-foreground mb-2">Tap to Speak</h3>
          <p className="text-small text-muted-foreground text-center max-w-sm">
            Press the microphone and ask any question about your study material. The AI will respond with a clear explanation.
          </p>
          <BlitzButton className="mt-6" size="lg" onClick={() => setOpen(true)}>
            <Mic size={16} strokeWidth={1.5} /> Start Listening
          </BlitzButton>

          {lastQuery && (
            <div className="mt-8 w-full max-w-md p-4 rounded-lg bg-secondary border border-border">
              <p className="text-micro text-muted-foreground mb-2">Last Question</p>
              <p className="text-body text-foreground">{lastQuery}</p>
            </div>
          )}
        </BlitzCard>
      </motion.div>

      <VoiceOverlay
        open={open}
        onClose={() => setOpen(false)}
        onSubmit={(text) => {
          setLastQuery(text);
          toast({ title: "Captured", description: text });
        }}
      />
    </div>
  );
}
