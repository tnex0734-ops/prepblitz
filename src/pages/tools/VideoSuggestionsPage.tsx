import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Youtube, Search, X } from "lucide-react";
import { useActiveSession } from "@/contexts/SessionContext";
import ToolWorkspace from "@/components/tools/ToolWorkspace";
import { CURATED_VIDEOS } from "@/lib/demoData";

interface VideoItem {
  id: string;
  title: string;
  channel: string;
  thumb: string;
}

function matchCuratedVideos(query: string): VideoItem[] {
  const tokens = query
    .toLowerCase()
    .split(/\s+/)
    .filter((w) => w.length > 2);
  if (!tokens.length) return CURATED_VIDEOS.slice(0, 4);
  const scored = CURATED_VIDEOS.map((v) => {
    const haystack = `${v.title} ${v.channel} ${v.tags.join(" ")}`.toLowerCase();
    const hits = tokens.reduce((acc, t) => acc + (haystack.includes(t) ? 1 : 0), 0);
    return { v, hits };
  });
  const matching = scored.filter((s) => s.hits > 0).sort((a, b) => b.hits - a.hits).map((s) => s.v);
  return matching.length ? matching : CURATED_VIDEOS.slice(0, 4);
}

export default function VideoSuggestionsPage() {
  const { active } = useActiveSession();
  const [q, setQ] = useState(active?.subjectName || "Quantum Mechanics");
  const [results, setResults] = useState<VideoItem[]>(() => matchCuratedVideos(active?.subjectName || "Quantum Mechanics"));
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState<string | null>(null);
  const [err, setErr] = useState("");

  useEffect(() => {
    if (active?.subjectName) {
      setQ(active.subjectName);
      setResults(matchCuratedVideos(active.subjectName));
    }
  }, [active?.subjectName]);

  const search = async () => {
    if (!q.trim()) return;
    setLoading(true);
    setErr("");
    const key = (import.meta as unknown as { env: Record<string, string | undefined> }).env.VITE_YOUTUBE_API_KEY;
    if (!key) {
      await new Promise((r) => setTimeout(r, 250));
      setResults(matchCuratedVideos(q));
      setLoading(false);
      return;
    }
    try {
      const r = await fetch(
        `https://www.googleapis.com/youtube/v3/search?part=snippet&q=${encodeURIComponent(q + " explained")}&type=video&maxResults=8&key=${key}`
      );
      const data = await r.json();
      if (data.error) throw new Error(data.error.message);
      const items = (data.items || []) as Array<{ id: { videoId: string }; snippet: { title: string; channelTitle: string; thumbnails?: { medium?: { url?: string } } } }>;
      setResults(
        items.map((it) => ({
          id: it.id.videoId,
          title: it.snippet.title,
          channel: it.snippet.channelTitle,
          thumb: it.snippet.thumbnails?.medium?.url || "",
        }))
      );
    } catch {
      setResults(matchCuratedVideos(q));
    }
    setLoading(false);
  };

  const status = loading ? "generating" : results.length ? "complete" : err ? "error" : "idle";

  return (
    <ToolWorkspace icon={Youtube} name="Video Suggestions" description="Curated YouTube lectures for any topic." status={status}>
      <div className="rounded-2xl border border-border bg-card p-5 space-y-3">
        <div className="flex gap-2">
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && search()}
            placeholder="e.g. Quantum Mechanics, Cellular Respiration, Linear Algebra…"
            className="flex-1 bg-secondary border border-border rounded-xl px-4 py-3 text-body text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
          />
          <button
            onClick={search}
            disabled={loading}
            className="inline-flex items-center gap-2 px-5 rounded-xl bg-primary text-primary-foreground font-semibold text-small hover:brightness-110 disabled:opacity-50"
          >
            <Search size={15} strokeWidth={1.5} /> Search
          </button>
        </div>
        <div className="flex flex-wrap gap-2">
          {["Quantum Mechanics", "Cellular Respiration", "Linear Algebra"].map((sample) => (
            <button
              key={sample}
              type="button"
              onClick={() => {
                setQ(sample);
                setResults(matchCuratedVideos(sample));
              }}
              className="text-[11px] px-2.5 py-1 rounded-lg border border-border bg-secondary/50 text-muted-foreground hover:text-foreground hover:border-primary/30 transition-colors"
            >
              {sample}
            </button>
          ))}
        </div>
        {err && <p className="text-[12px] text-destructive">{err}</p>}
      </div>

      {loading && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="aspect-video rounded-xl bg-muted animate-pulse" />
          ))}
        </div>
      )}

      {results.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {results.map((v, i) => (
            <motion.button
              key={v.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.04 }}
              onClick={() => setOpen(v.id)}
              className="text-left rounded-xl border border-border bg-card overflow-hidden hover:border-primary/30 transition-colors group"
            >
              <div className="aspect-video bg-muted overflow-hidden">
                <img src={v.thumb} alt={v.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
              </div>
              <div className="p-3">
                <p className="text-[13px] font-semibold text-foreground line-clamp-2 leading-snug">{v.title}</p>
                <p className="text-[11px] text-muted-foreground mt-1">{v.channel}</p>
              </div>
            </motion.button>
          ))}
        </div>
      )}

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
            onClick={() => setOpen(null)}
          >
            <motion.div
              initial={{ scale: 0.95 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.95 }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-3xl aspect-video bg-black rounded-2xl overflow-hidden"
            >
              <button onClick={() => setOpen(null)} className="absolute -top-10 right-0 text-white/70 hover:text-white">
                <X size={20} />
              </button>
              <iframe src={`https://www.youtube.com/embed/${open}?autoplay=1`} className="w-full h-full" allow="autoplay; encrypted-media" allowFullScreen />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </ToolWorkspace>
  );
}
