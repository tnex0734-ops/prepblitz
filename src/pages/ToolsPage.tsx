import { motion } from "framer-motion";
import { FileText, Layers, ClipboardList, Brain, Headphones, Youtube, Mic, Users, ArrowUpRight } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useActiveSession } from "@/contexts/SessionContext";

const TOOLS = [
  { icon: FileText, name: "AI Summary", desc: "Distill any document into key topics, points, and takeaways.", path: "/tools/ai-summary", ghost: "Σ" },
  { icon: Layers, name: "Flashcards", desc: "Generate flippable Q&A cards from your notes in seconds.", path: "/tools/flashcards", ghost: "▭▭" },
  { icon: ClipboardList, name: "Cheatsheet", desc: "Dense, scannable markdown cheatsheets you can print.", path: "/tools/cheatsheet", ghost: "≡" },
  { icon: Brain, name: "Adaptive Quiz", desc: "MCQs with instant feedback and explanations.", path: "/tools/adaptive-quiz", ghost: "?" },
  { icon: Headphones, name: "Audiobook", desc: "Listen to AI-narrated study scripts on the go.", path: "/tools/audiobook", ghost: "♪" },
  { icon: Youtube, name: "Video Suggestions", desc: "Curated YouTube lectures for any topic.", path: "/tools/video-suggestions", ghost: "▶" },
  { icon: Mic, name: "Voice Assistant", desc: "Ask questions and get answers spoken back.", path: "/tools/voice-assistant", ghost: "○" },
  { icon: Users, name: "Collab Session", desc: "Study live with friends in real time.", path: "/tools/collab-session", ghost: "◐" },
];

export default function ToolsPage() {
  const navigate = useNavigate();
  const { active } = useActiveSession();

  return (
    <div className="max-w-5xl mx-auto px-4 md:px-8 py-8">
      <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
        <p className="text-[11px] uppercase tracking-[0.18em] text-primary/80 font-semibold mb-2">Command Center</p>
        <h1 className="text-[32px] md:text-[38px] leading-[1.1] font-display font-black tracking-tight text-foreground">
          Your study <span className="italic text-primary">toolkit</span>
        </h1>
        <p className="text-body text-muted-foreground mt-2 max-w-xl">
          Eight focused workspaces. Drop a file, paste a topic, generate in-page. No tabs, no redirects.
        </p>
      </motion.div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {TOOLS.map((tool, i) => (
          <motion.button
            key={tool.name}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.06, duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            whileHover={{ y: -4 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => navigate(tool.path)}
            className="group relative text-left bg-card border border-primary/10 hover:border-primary/30 rounded-2xl p-5 overflow-hidden transition-colors duration-200 shadow-[0_4px_16px_-8px_rgba(0,0,0,0.4)] hover:shadow-[0_12px_32px_-12px_hsl(var(--primary)/0.25)]"
          >
            {/* Ghost glyph */}
            <span
              aria-hidden
              className="absolute -bottom-6 -right-2 text-[120px] leading-none font-display font-black text-primary/[0.05] group-hover:text-primary/10 transition-colors select-none pointer-events-none"
            >
              {tool.ghost}
            </span>

            {/* Status pill */}
            <div className="absolute top-4 right-4">
              {active ? (
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-500 border border-emerald-500/20 font-medium">
                  Ready
                </span>
              ) : (
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-muted text-muted-foreground border border-border font-medium">
                  Upload
                </span>
              )}
            </div>

            <div className="relative z-10">
              <div className="w-11 h-11 rounded-xl bg-primary/10 border border-primary/15 flex items-center justify-center mb-4">
                <tool.icon size={20} strokeWidth={1.5} className="text-primary" />
              </div>
              <h3 className="text-[16px] font-display font-bold text-foreground tracking-tight">{tool.name}</h3>
              <p className="text-[12.5px] leading-[1.55] text-muted-foreground mt-1.5 mb-5">{tool.desc}</p>

              <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-primary px-2.5 py-1 rounded-md border border-primary/25 group-hover:bg-primary/10 transition-colors">
                Open <ArrowUpRight size={11} strokeWidth={2} />
              </span>
            </div>
          </motion.button>
        ))}
      </div>
    </div>
  );
}
