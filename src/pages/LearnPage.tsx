import { motion } from "framer-motion";
import { Upload, Type, ArrowRight } from "lucide-react";
import { useNavigate } from "react-router-dom";
import BlitzButton from "@/components/BlitzButton";

export default function LearnPage() {
  const navigate = useNavigate();

  return (
    <div className="max-w-2xl mx-auto px-4 md:px-8 py-8 space-y-6">
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-display-m text-foreground mb-2">Learn</h1>
        <p className="text-body text-muted-foreground">Upload content or enter a topic to start a session.</p>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
      >
        <div
          onClick={() => navigate("/session")}
          className="border-2 border-dashed border-border rounded-2xl p-12 text-center hover:border-primary/30 transition-colors duration-200 cursor-pointer"
        >
          <Upload size={40} strokeWidth={1.5} className="text-muted-foreground mx-auto mb-4" />
          <p className="text-body font-semibold text-foreground mb-1">Drop files here or click to start</p>
          <p className="text-small text-muted-foreground">PDF, DOCX, TXT, or images</p>
        </div>
      </motion.div>

      <div className="flex items-center gap-4">
        <div className="flex-1 h-px bg-border" />
        <span className="text-micro text-muted-foreground">OR</span>
        <div className="flex-1 h-px bg-border" />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.15 }}
      >
        <div className="flex gap-3">
          <div className="flex-1 relative">
            <Type size={18} strokeWidth={1.5} className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <input
              type="text"
              placeholder="Type a topic to study..."
              className="w-full bg-card border border-border rounded-xl py-3 pl-12 pr-4 text-body text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring transition-shadow"
              onKeyDown={(e) => {
                if (e.key === "Enter" && (e.target as HTMLInputElement).value.trim()) {
                  navigate("/session");
                }
              }}
            />
          </div>
          <BlitzButton onClick={() => navigate("/session")}>
            <ArrowRight size={18} strokeWidth={1.5} />
          </BlitzButton>
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="text-center"
      >
        <BlitzButton variant="secondary" onClick={() => navigate("/session")}>
          Start a New Study Session <ArrowRight size={14} strokeWidth={1.5} className="inline ml-1" />
        </BlitzButton>
      </motion.div>
    </div>
  );
}
