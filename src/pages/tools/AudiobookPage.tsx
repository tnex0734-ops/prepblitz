import { motion } from "framer-motion";
import { Headphones, ArrowLeft, Sparkles, BookOpen, RotateCcw } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { setPendingUploads } from "@/lib/pendingUploads";
import ActiveSessionBanner from "@/components/ActiveSessionBanner";
import BlitzButton from "@/components/BlitzButton";
import BlitzCard from "@/components/BlitzCard";
import UploadZone from "@/components/UploadZone";
import { useState } from "react";

export default function AudiobookPage() {
  const navigate = useNavigate();
  const [tab, setTab] = useState<"new" | "revise">("new");

  return (
    <div className="max-w-3xl mx-auto px-4 md:px-8 py-8 space-y-6">
      <ActiveSessionBanner toolName="Audiobook" />
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
        <Link to="/tools" className="inline-flex items-center gap-1.5 text-small text-muted-foreground hover:text-foreground transition-colors mb-4">
          <ArrowLeft size={16} strokeWidth={1.5} /> Back to Tools
        </Link>
        <div className="flex items-center gap-3 mb-2">
          <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
            <Headphones size={20} strokeWidth={1.5} className="text-primary" />
          </div>
          <h1 className="text-display-m text-foreground">Audiobook</h1>
        </div>
        <p className="text-body text-muted-foreground">Listen to your study material on the go.</p>
      </motion.div>

      {/* Tab Switcher */}
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }}>
        <div className="flex gap-1 bg-secondary rounded-xl p-1">
          <button
            onClick={() => setTab("new")}
            className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg text-small font-medium transition-colors ${
              tab === "new" ? "bg-card text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <BookOpen size={16} strokeWidth={1.5} /> New Content
          </button>
          <button
            onClick={() => setTab("revise")}
            className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg text-small font-medium transition-colors ${
              tab === "revise" ? "bg-card text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <RotateCcw size={16} strokeWidth={1.5} /> Revise Previous
          </button>
        </div>
      </motion.div>

      {tab === "new" ? (
        <>
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
            <BlitzCard>
              <h3 className="text-heading font-semibold text-foreground mb-4">Upload Content</h3>
              <UploadZone onFileSelect={(file) => { setPendingUploads([file]); navigate("/session"); }} onFilesSelect={(files) => { setPendingUploads(files); navigate("/session"); }} />
            </BlitzCard>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}>
            <BlitzCard>
              <h3 className="text-heading font-semibold text-foreground mb-4">Or Enter a Topic</h3>
              <div className="flex gap-3">
                <input
                  type="text"
                  placeholder="e.g. Electromagnetic Waves, Periodic Table..."
                  className="flex-1 bg-secondary border border-border rounded-lg px-4 py-3 text-body text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring transition-all"
                />
                <BlitzButton>
                  <Sparkles size={16} strokeWidth={1.5} /> Generate Audio
                </BlitzButton>
              </div>
            </BlitzCard>
          </motion.div>
        </>
      ) : (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
          <BlitzCard className="flex flex-col items-center py-8">
            <RotateCcw size={32} strokeWidth={1.5} className="text-muted-foreground mb-4" />
            <h3 className="text-heading font-semibold text-foreground mb-2">Revise What You've Studied</h3>
            <p className="text-small text-muted-foreground text-center max-w-sm mb-4">
              Generate audio summaries of topics you've already covered. Perfect for revision on the go.
            </p>
            <BlitzButton>
              <Sparkles size={16} strokeWidth={1.5} /> Generate Revision Audio
            </BlitzButton>
          </BlitzCard>
        </motion.div>
      )}
    </div>
  );
}
