import { motion } from "framer-motion";
import { Wrench, FileText, Layers, ClipboardList, Brain, Headphones, Youtube, Mic, Users } from "lucide-react";
import BlitzButton from "@/components/BlitzButton";

const TOOLS = [
  { icon: FileText, name: "AI Summary", desc: "Generate concise summaries from any content" },
  { icon: Layers, name: "Flashcards", desc: "Create smart flashcards instantly" },
  { icon: ClipboardList, name: "Cheatsheet", desc: "Get a quick reference cheatsheet" },
  { icon: Brain, name: "Adaptive Quiz", desc: "Quiz that adjusts to your level" },
  { icon: Headphones, name: "Audiobook", desc: "Listen to your study material" },
  { icon: Youtube, name: "Video Suggestions", desc: "Curated YouTube lectures" },
  { icon: Mic, name: "Voice Assistant", desc: "Ask questions with your voice" },
  { icon: Users, name: "Collab Session", desc: "Study with friends in real-time" },
];

export default function ToolsPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 md:px-8 py-8">
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8"
      >
        <h1 className="text-display-m text-foreground mb-2">Tools</h1>
        <p className="text-body text-muted-foreground">Everything you need to study effectively.</p>
      </motion.div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {TOOLS.map((tool, i) => (
          <motion.div
            key={tool.name}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 + 0.1 }}
            whileHover={{ y: -2 }}
            whileTap={{ scale: 0.98 }}
            className="bg-card border border-border rounded-xl p-5 cursor-pointer hover:border-primary/20 transition-colors duration-200"
          >
            <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center mb-4">
              <tool.icon size={20} strokeWidth={1.5} className="text-primary" />
            </div>
            <h3 className="text-body font-semibold text-foreground mb-1">{tool.name}</h3>
            <p className="text-small text-muted-foreground mb-4">{tool.desc}</p>
            <BlitzButton size="sm" variant="secondary">Use</BlitzButton>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
