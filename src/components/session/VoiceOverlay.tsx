import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Mic, X, Send } from "lucide-react";

interface VoiceOverlayProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (text: string) => void;
}

// Minimal typings for Web Speech API
type SR = any;

export default function VoiceOverlay({ open, onClose, onSubmit }: VoiceOverlayProps) {
  const [transcript, setTranscript] = useState("");
  const [interim, setInterim] = useState("");
  const [error, setError] = useState<string | null>(null);
  const recogRef = useRef<SR | null>(null);

  useEffect(() => {
    if (!open) return;
    const SpeechRecognition: any =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setError("Speech recognition isn't supported in this browser. Try Chrome or Edge.");
      return;
    }
    const r = new SpeechRecognition();
    r.continuous = true;
    r.interimResults = true;
    r.lang = "en-US";
    r.onresult = (e: any) => {
      let finalTxt = "";
      let interimTxt = "";
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const res = e.results[i];
        if (res.isFinal) finalTxt += res[0].transcript;
        else interimTxt += res[0].transcript;
      }
      if (finalTxt) setTranscript((prev) => (prev + " " + finalTxt).trim());
      setInterim(interimTxt);
    };
    r.onerror = (e: any) => setError(e.error || "Recognition error");
    r.onend = () => {
      // Restart while overlay is open to keep listening
      if (recogRef.current === r && open) {
        try { r.start(); } catch {}
      }
    };
    recogRef.current = r;
    setTranscript("");
    setInterim("");
    setError(null);
    try { r.start(); } catch {}
    return () => {
      recogRef.current = null;
      try { r.stop(); } catch {}
    };
  }, [open]);

  const handleSubmit = () => {
    const text = (transcript + " " + interim).trim();
    if (!text) return;
    onSubmit(text);
    onClose();
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-background/70 backdrop-blur-md"
        >
          <button
            onClick={onClose}
            className="absolute top-6 right-6 p-2 rounded-full text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors"
            aria-label="Close voice assistant"
          >
            <X size={20} strokeWidth={1.5} />
          </button>

          {/* Pulsing mic */}
          <div className="relative flex items-center justify-center mb-10">
            <motion.div
              className="absolute w-40 h-40 rounded-full bg-primary/20"
              animate={{ scale: [1, 1.4, 1], opacity: [0.4, 0, 0.4] }}
              transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
            />
            <motion.div
              className="absolute w-40 h-40 rounded-full bg-primary/15"
              animate={{ scale: [1, 1.7, 1], opacity: [0.3, 0, 0.3] }}
              transition={{ duration: 2.6, repeat: Infinity, ease: "easeInOut", delay: 0.4 }}
            />
            <div className="relative w-24 h-24 rounded-full bg-primary flex items-center justify-center shadow-lg shadow-primary/40">
              <Mic size={36} strokeWidth={1.5} className="text-primary-foreground" />
            </div>
          </div>

          {/* Transcript */}
          <div className="w-full max-w-2xl px-6 text-center min-h-[140px]">
            {error ? (
              <p className="text-destructive text-body">{error}</p>
            ) : (
              <p className="text-display-m font-display leading-tight">
                <span className="text-foreground">{transcript || (!interim && (
                  <span className="text-muted-foreground">Listening… start speaking</span>
                ))}</span>
                {interim && (
                  <>
                    {transcript && " "}
                    <span className="text-muted-foreground">{interim}</span>
                  </>
                )}
              </p>
            )}
          </div>

          {/* Actions */}
          <div className="mt-10 flex items-center gap-3">
            <button
              onClick={() => { setTranscript(""); setInterim(""); }}
              className="px-4 py-2 rounded-lg text-small text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors"
            >
              Clear
            </button>
            <button
              onClick={handleSubmit}
              disabled={!(transcript + interim).trim()}
              className="flex items-center gap-2 px-5 py-2.5 rounded-lg text-small font-medium bg-primary text-primary-foreground hover:bg-primary/90 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
              <Send size={14} strokeWidth={1.5} /> Send
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
