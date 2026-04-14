import { motion } from "framer-motion";
import { Users, ArrowLeft, Link2, Copy } from "lucide-react";
import { Link } from "react-router-dom";
import BlitzButton from "@/components/BlitzButton";
import BlitzCard from "@/components/BlitzCard";

export default function CollabSessionPage() {
  return (
    <div className="max-w-3xl mx-auto px-4 md:px-8 py-8 space-y-6">
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
        <Link to="/tools" className="inline-flex items-center gap-1.5 text-small text-muted-foreground hover:text-foreground transition-colors mb-4">
          <ArrowLeft size={16} strokeWidth={1.5} /> Back to Tools
        </Link>
        <div className="flex items-center gap-3 mb-2">
          <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
            <Users size={20} strokeWidth={1.5} className="text-primary" />
          </div>
          <h1 className="text-display-m text-foreground">Collab Session</h1>
        </div>
        <p className="text-body text-muted-foreground">Study with friends in real-time.</p>
      </motion.div>

      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
        <BlitzCard>
          <h3 className="text-heading font-semibold text-foreground mb-2">Create a Session</h3>
          <p className="text-small text-muted-foreground mb-4">Start a new collaborative study session and invite your friends.</p>
          <BlitzButton>
            <Link2 size={16} strokeWidth={1.5} /> Create Session
          </BlitzButton>
        </BlitzCard>
      </motion.div>

      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}>
        <BlitzCard>
          <h3 className="text-heading font-semibold text-foreground mb-2">Join a Session</h3>
          <p className="text-small text-muted-foreground mb-4">Paste a session link or code to join your friend's session.</p>
          <div className="flex gap-3">
            <input
              type="text"
              placeholder="Paste session link or code..."
              className="flex-1 bg-secondary border border-border rounded-lg px-4 py-3 text-body text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring transition-all"
            />
            <BlitzButton variant="secondary">Join</BlitzButton>
          </div>
        </BlitzCard>
      </motion.div>
    </div>
  );
}
