import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowRight, Plus, Users, X, UserPlus, Trash2, BookOpen } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { formatDistanceToNow } from "date-fns";
import { demoStore, useDemoStore } from "@/lib/demoStore";
import BlitzButton from "@/components/BlitzButton";
import BlitzCard from "@/components/BlitzCard";
import StatsBar from "@/components/StatsBar";
import ActivityHeatmap from "@/components/ActivityHeatmap";
import StreakWidget from "@/components/StreakWidget";
import XPBadge from "@/components/XPBadge";
import subjectsGlow from "@/assets/subjects-glow.png";

function getGreeting() {
  const h = new Date().getHours();
  if (h < 12) return "Good morning";
  if (h < 17) return "Good afternoon";
  return "Good evening";
}

const SUBJECT_TYPES = ["General", "Science", "Math", "Humanities", "Language", "Exam"];

export default function HomeDashboard() {
  const navigate = useNavigate();
  const { profile, subjects, friends: allFriends } = useDemoStore();
  const [showInput, setShowInput] = useState(false);
  const [newSubject, setNewSubject] = useState("");
  const [newType, setNewType] = useState<string>("General");
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [showFriends, setShowFriends] = useState(false);
  const [friendInput, setFriendInput] = useState("");

  const acceptedFriends = allFriends.filter((f) => f.status === "accepted");
  const firstName = profile.name.trim().split(" ")[0] || "Student";

  const handleAddSubject = () => {
    const trimmed = newSubject.trim();
    if (!trimmed) return;
    demoStore.addSubject(trimmed, newType);
    setNewSubject("");
    setShowInput(false);
  };

  const handleDeleteSubject = (id: string) => {
    demoStore.deleteSubject(id);
    setConfirmDeleteId(null);
  };

  const handleAddFriend = () => {
    const trimmed = friendInput.trim();
    if (!trimmed) return;
    demoStore.addQuickFriend(trimmed);
    setFriendInput("");
  };

  return (
    <div className="dot-grid-bg min-h-screen lg:h-screen lg:overflow-hidden">
      <div className="relative z-10 max-w-[1400px] mx-auto px-4 md:px-6 py-4 h-full flex flex-col gap-4">
        {/* HEADER */}
        <header className="h-14 shrink-0 flex items-center justify-between">
          <div>
            <h1 className="text-[26px] md:text-[28px] leading-[1.15] font-display font-black tracking-tight text-foreground">
              {getGreeting()}, <span className="text-primary italic">{firstName}</span>
            </h1>
            <p className="text-[12px] text-muted-foreground mt-1.5 tracking-wide">Ready to Blitz? · Demo Mode</p>
          </div>
          <button
            onClick={() => setShowFriends(true)}
            className="relative w-10 h-10 rounded-lg neu-raised flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors"
            aria-label="Friends"
          >
            <Users size={18} strokeWidth={1.5} />
            {acceptedFriends.length > 0 && (
              <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-primary text-primary-foreground text-[10px] font-bold flex items-center justify-center">
                {acceptedFriends.length}
              </span>
            )}
          </button>
        </header>

        {/* Friends overlay */}
        <AnimatePresence>
          {showFriends && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 bg-background/80 backdrop-blur-sm flex items-start justify-center pt-24 px-4"
              onClick={() => setShowFriends(false)}
            >
              <motion.div
                initial={{ y: -10, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ y: -10, opacity: 0 }}
                onClick={(e) => e.stopPropagation()}
                className="w-full max-w-md"
              >
                <BlitzCard hoverable={false}>
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-subheading font-semibold text-foreground">Friends</h3>
                    <button onClick={() => setShowFriends(false)} className="text-muted-foreground hover:text-foreground">
                      <X size={18} strokeWidth={1.5} />
                    </button>
                  </div>
                  <div className="flex gap-3 mb-4">
                    <input
                      type="text"
                      value={friendInput}
                      onChange={(e) => setFriendInput(e.target.value)}
                      onKeyDown={(e) => e.key === "Enter" && handleAddFriend()}
                      placeholder="Add demo friend name…"
                      className="flex-1 bg-secondary border border-border rounded-lg px-4 py-2.5 text-small text-foreground focus:outline-none focus:ring-1 focus:ring-ring"
                    />
                    <BlitzButton size="sm" onClick={handleAddFriend}>
                      <UserPlus size={14} strokeWidth={1.5} /> Add
                    </BlitzButton>
                  </div>
                  {acceptedFriends.length === 0 ? (
                    <p className="text-small text-muted-foreground text-center py-4">No friends yet.</p>
                  ) : (
                    <div className="space-y-2 max-h-64 overflow-y-auto">
                      {acceptedFriends.map((f) => (
                        <div key={f.user_id} className="flex items-center justify-between gap-3 border border-border rounded-lg px-3 py-2">
                          <div className="flex items-center gap-3 min-w-0">
                            <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                              <span className="text-micro text-primary font-semibold">{f.name[0]?.toUpperCase()}</span>
                            </div>
                            <span className="text-small text-foreground truncate">{f.name}</span>
                          </div>
                          <span className="text-micro text-muted-foreground shrink-0">{f.xp} XP</span>
                        </div>
                      ))}
                    </div>
                  )}
                </BlitzCard>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* MAIN GRID */}
        <div className="flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-[58fr_42fr] gap-4">
          {/* LEFT */}
          <div className="grid grid-rows-1 lg:grid-rows-[35fr_65fr] gap-3 min-h-0">
            {/* Start Session */}
            <div className="neu-raised rounded-2xl p-5 relative overflow-hidden flex flex-col justify-between min-h-[180px]">
              <span className="ghost-text right-4 bottom-0 text-foreground">GO</span>
              <div className="relative z-10">
                <h2 className="text-[22px] leading-[1.2] font-display font-black tracking-tight text-foreground">
                  Start a New Session
                </h2>
                <p className="text-small text-muted-foreground mt-2 leading-relaxed">Upload content, preview demo PDFs, or ask anything.</p>
              </div>
              <motion.div
                animate={{ scale: [1, 1.015, 1] }}
                transition={{ duration: 2.5, repeat: Infinity, ease: "easeInOut" }}
                className="relative z-10 w-fit"
              >
                <BlitzButton onClick={() => navigate("/session")}>
                  Start Session <ArrowRight size={16} strokeWidth={1.5} />
                </BlitzButton>
              </motion.div>
            </div>

            {/* Subjects */}
            <div className="neu-raised rounded-2xl p-5 relative overflow-hidden flex flex-col min-h-0">
              <img
                src={subjectsGlow}
                alt=""
                aria-hidden="true"
                loading="lazy"
                className="pointer-events-none select-none absolute -right-8 -bottom-10 w-56 h-56 opacity-30 mix-blend-screen [filter:drop-shadow(0_0_30px_hsl(var(--primary)/0.8))_drop-shadow(0_0_60px_hsl(var(--primary)/0.5))]"
              />
              <div className="relative z-10 flex items-center justify-between mb-3 gap-3 shrink-0">
                <div>
                  <h2 className="text-[20px] leading-[1.2] font-display font-black tracking-tight text-foreground">Your Subjects</h2>
                  <p className="text-[12px] text-muted-foreground mt-1 tracking-wide">Track topics you're learning.</p>
                </div>
                <BlitzButton size="sm" onClick={() => setShowInput(true)} className="shrink-0">
                  <Plus size={14} strokeWidth={1.5} /> Add Subject
                </BlitzButton>
              </div>

              {showInput && (
                <div className="relative z-10 space-y-2 mb-3 shrink-0">
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={newSubject}
                      onChange={(e) => setNewSubject(e.target.value)}
                      onKeyDown={(e) => e.key === "Enter" && handleAddSubject()}
                      placeholder="e.g. Organic Chemistry…"
                      autoFocus
                      className="flex-1 min-w-0 bg-secondary border border-border rounded-lg px-3 py-2 text-small text-foreground focus:outline-none focus:ring-1 focus:ring-ring"
                    />
                    <BlitzButton size="sm" onClick={handleAddSubject}>Add</BlitzButton>
                    <BlitzButton size="sm" variant="ghost" onClick={() => { setShowInput(false); setNewSubject(""); }}>Cancel</BlitzButton>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {SUBJECT_TYPES.map((t) => (
                      <button
                        key={t}
                        onClick={() => setNewType(t)}
                        className={`px-2.5 py-1 rounded-full text-[10px] font-semibold uppercase tracking-wider border transition-colors ${
                          newType === t
                            ? "bg-primary text-primary-foreground border-primary"
                            : "bg-transparent text-muted-foreground border-border hover:text-foreground"
                        }`}
                      >
                        {t}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div className="relative z-10 flex-1 min-h-0 overflow-auto">
                {subjects.length === 0 && !showInput ? (
                  <div className="border border-border border-dashed rounded-lg p-6 text-center h-full flex flex-col items-center justify-center">
                    <BookOpen size={24} strokeWidth={1.5} className="text-muted-foreground mb-2" />
                    <p className="text-small text-muted-foreground mb-3">No subjects yet.</p>
                    <BlitzButton size="sm" onClick={() => setShowInput(true)}>
                      <Plus size={14} strokeWidth={1.5} /> Add Your First
                    </BlitzButton>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {subjects.map((sub) => {
                      const isConfirming = confirmDeleteId === sub.id;
                      const lastLabel = sub.last_studied
                        ? `${formatDistanceToNow(new Date(sub.last_studied))} ago`
                        : "Not started yet";
                      return (
                        <div
                          key={sub.id}
                          onClick={() => !isConfirming && navigate(`/session/${sub.linked_session_id}`)}
                          className="group relative bg-secondary border border-border rounded-lg p-3 cursor-pointer hover:border-primary/30 transition-colors"
                        >
                          {!isConfirming ? (
                            <button
                              onClick={(e) => { e.stopPropagation(); setConfirmDeleteId(sub.id); }}
                              className="absolute top-1.5 right-1.5 opacity-0 group-hover:opacity-100 transition-opacity text-muted-foreground hover:text-destructive p-1"
                              aria-label="Delete subject"
                            >
                              <Trash2 size={12} strokeWidth={1.5} />
                            </button>
                          ) : (
                            <div
                              onClick={(e) => e.stopPropagation()}
                              className="absolute top-1 right-1 flex items-center gap-1 bg-card border border-border rounded px-1.5 py-1 text-[10px]"
                            >
                              <span className="text-muted-foreground">Delete?</span>
                              <button onClick={() => handleDeleteSubject(sub.id)} className="text-destructive font-semibold hover:underline">Yes</button>
                              <button onClick={() => setConfirmDeleteId(null)} className="text-muted-foreground hover:text-foreground">No</button>
                            </div>
                          )}
                          <div className="flex items-center gap-2 pr-6">
                            <p className="text-[15px] leading-snug font-semibold text-foreground truncate">{sub.name}</p>
                          </div>
                          {sub.subject_type && (
                            <span className="inline-block mt-2 px-2 py-0.5 rounded-full bg-primary/15 text-primary text-[10px] font-semibold uppercase tracking-wider">
                              {sub.subject_type}
                            </span>
                          )}
                          <p className="text-[11px] text-muted-foreground mt-2 leading-relaxed">
                            {sub.session_count || 0} sessions · {lastLabel}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* RIGHT */}
          <div className="grid grid-rows-[auto_1fr_auto] lg:grid-rows-[15fr_55fr_30fr] gap-3 min-h-0">
            <div className="min-h-[80px]">
              <StatsBar
                sessions={profile.todaySessions}
                minutes={profile.todayMinutes}
                questions={profile.todayQuestions}
              />
            </div>
            <div className="min-h-0">
              <ActivityHeatmap />
            </div>
            <div className="neu-raised rounded-2xl p-4 relative overflow-hidden">
              <span className="ghost-text -right-4 -top-2 text-foreground">BLITZ</span>
              <div className="relative z-10 space-y-3">
                <StreakWidget streak={profile.streak} />
                <XPBadge xp={profile.xp} />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
