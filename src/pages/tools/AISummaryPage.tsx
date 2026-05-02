import { motion } from "framer-motion";
import { FileText, ArrowLeft, Upload, Sparkles } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { setPendingUploads } from "@/lib/pendingUploads";
import ActiveSessionBanner from "@/components/ActiveSessionBanner";
import BlitzButton from "@/components/BlitzButton";
import BlitzCard from "@/components/BlitzCard";
import UploadZone from "@/components/UploadZone";

export default function AISummaryPage() {
  const navigate = useNavigate();
  return (
    <div className="max-w-3xl mx-auto px-4 md:px-8 py-8 space-y-6">
      <ActiveSessionBanner toolName="AI Summary" />
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
        <Link to="/tools" className="inline-flex items-center gap-1.5 text-small text-muted-foreground hover:text-foreground transition-colors mb-4">
          <ArrowLeft size={16} strokeWidth={1.5} /> Back to Tools
        </Link>
        <div className="flex items-center gap-3 mb-2">
          <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
            <FileText size={20} strokeWidth={1.5} className="text-primary" />
          </div>
          <h1 className="text-display-m text-foreground">AI Summary</h1>
        </div>
        <p className="text-body text-muted-foreground">Upload a document or enter a topic to generate a concise summary.</p>
      </motion.div>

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
              placeholder="e.g. Photosynthesis, Wave Optics, Thermodynamics..."
              className="flex-1 bg-secondary border border-border rounded-lg px-4 py-3 text-body text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring transition-all"
            />
            <BlitzButton>
              <Sparkles size={16} strokeWidth={1.5} /> Generate
            </BlitzButton>
          </div>
        </BlitzCard>
      </motion.div>
    </div>
  );
}
