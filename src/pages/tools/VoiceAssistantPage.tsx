import { useState } from "react";
import { motion } from "framer-motion";
import { Mic } from "lucide-react";
import ToolWorkspace from "@/components/tools/ToolWorkspace";
import BlitzButton from "@/components/BlitzButton";
import VoiceOverlay from "@/components/session/VoiceOverlay";
import { toast } from "@/hooks/use-toast";

export default function VoiceAssistantPage() {
  const [open, setOpen] = useState(false);
  const [lastQuery, setLastQuery] = useState<string>("");

  const status = lastQuery ? "complete" : "idle";

  return (
    <ToolWorkspace icon={Mic} name="Voice Assistant" description="Ask questions with your voice and get instant answers." status={status}>
      <div className="rounded-2xl border border-primary/10 bg-card p-8 flex flex-col items-center">
        <motion.button
          className="w-24 h-24 rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center mb-5"
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => setOpen(true)}
        >
          <Mic size={36} strokeWidth={1.5} className="text-primary" />
        </motion.button>
        <h3 className="text-[16px] font-display font-bold text-foreground mb-1.5">Tap to Speak</h3>
        <p className="text-[12.5px] text-muted-foreground text-center max-w-sm leading-relaxed">
          Press the microphone and ask anything about your study material.
        </p>
        <BlitzButton className="mt-5" size="lg" onClick={() => setOpen(true)}>
          <Mic size={16} strokeWidth={1.5} /> Start Listening
        </BlitzButton>

        {lastQuery && (
          <div className="mt-7 w-full max-w-md p-4 rounded-xl bg-secondary border border-border">
            <p className="text-[10px] uppercase tracking-[0.12em] text-muted-foreground mb-1.5">Last Question</p>
            <p className="text-body text-foreground">{lastQuery}</p>
          </div>
        )}
      </div>

      <VoiceOverlay
        open={open}
        onClose={() => setOpen(false)}
        onSubmit={(text) => {
          setLastQuery(text);
          toast({ title: "Captured", description: text });
        }}
      />
    </ToolWorkspace>
  );
}
