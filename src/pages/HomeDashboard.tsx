import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowRight, Plus, Users, X, UserPlus, Trash2, BookOpen } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { formatDistanceToNow } from "date-fns";
import { supabase } from "@/integrations/supabase/client";
import BlitzButton from "@/components/BlitzButton";
import BlitzCard from "@/components/BlitzCard";
import StatsBar from "@/components/StatsBar";
import ActivityHeatmap from "@/components/ActivityHeatmap";
import StreakWidget from "@/components/StreakWidget";
import XPBadge from "@/components/XPBadge";
import subjectsGlow from "@/assets/subjects-glow.png";

interface SubjectRow {
  id: string;
  name: string;
  subject_type: string | null;
  session_count: number | null;
  last_studied: string | null;
}

function getGreeting() {
  const h = new Date().getHours();
  if (h < 12) return "Good morning";
  if (h < 17) return "Good afternoon";
  return "Good evening";
}

const SUBJECT_TYPES = ["General", "Science", "Math", "Humanities", "Language", "Exam"];

export default function HomeDashboard() {
  const navigate = useNavigate();
  const [subjects, setSubjects] = useState<SubjectRow[]>([]);
  const [showInput, setShowInput] = useState(false);
  const [newSubject, setNewSubject] = useState("");
  const [newType, setNewType] = useState<string>("General");
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [showFriends, setShowFriends] = useState(false);
  const [friends, setFriends] = useState<string[]>([]);
  const [friendInput, setFriendInput] = useState("");
  const [userName, setUserName] = useState("Student");
  const [stats, setStats] = useState({ sessions: 0, questions: 0, minutes: 0, streak: 0, xp: 0 });
  const [userId, setUserId] = useState<string | null>(null);

  useEffect(() => {
    let channel: ReturnType<typeof supabase.channel> | null = null;
    async function load() {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;
      setUserId(user.id);

      const { data: profile } = await supabase.from("profiles").select("name, streak, xp").eq("user_id", user.id).maybeSingle();
      if (profile?.name) setUserName(profile.name.split(" ")[0]);

      const { data: subs } = await supabase
        .from("subjects")
        .select("id, name, subject_type, session_count, last_studied")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });
      if (subs) setSubjects(subs as SubjectRow[]);

      const today = new Date().toISOString().split("T")[0];
      const { data: sessions } = await supabase.from("sessions").select("duration, xp_earned").eq("user_id", user.id).gte("created_at", today);
      const { count: qCount } = await supabase.from("quiz_questions").select("id", { count: "exact", head: true }).eq("user_id", user.id).gte("created_at", today);

      const totalSec = (sessions || []).reduce((a, s) => a + (s.duration || 0), 0);
      setStats({
        sessions: sessions?.length || 0,
        questions: qCount || 0,
        minutes: Math.round(totalSec / 60),
        streak: profile?.streak || 0,
        xp: profile?.xp || 0,
      });

      // Realtime: keep subjects list in sync
      channel = supabase
        .channel(`subjects:${user.id}`)
        .on(
          "postgres_changes",
          { event: "*", schema: "public", table: "subjects", filter: `user_id=eq.${user.id}` },
          (payload) => {
            setSubjects((prev) => {
              if (payload.eventType === "INSERT") {
                const row = payload.new as SubjectRow;
                if (prev.some((s) => s.id === row.id)) return prev;
                return [row, ...prev];
              }
              if (payload.eventType === "UPDATE") {
                const row = payload.new as SubjectRow;
                return prev.map((s) => (s.id === row.id ? row : s));
              }
              if (payload.eventType === "DELETE") {
                const row = payload.old as { id: string };
                return prev.filter((s) => s.id !== row.id);
              }
              return prev;
            });
          }
        )
        .subscribe();
    }
    load();
    return () => {
      if (channel) supabase.removeChannel(channel);
    };
  }, []);

  const handleAddSubject = async () => {
    const trimmed = newSubject.trim();
    if (!trimmed || !userId) return;
    const { error } = await supabase.from("subjects").insert({
      name: trimmed,
      user_id: userId,
      subject_type: newType,
    });
    if (!error) {
      setNewSubject("");
      setShowInput(false);
      // realtime sub will append
    }
  };

  const handleDeleteSubject = async (id: string) => {
    const { error } = await supabase.from("subjects").delete().eq("id", id);
    if (!error) {
      setConfirmDeleteId(null);
      // realtime will remove, but local fallback:
      setSubjects((prev) => prev.filter((s) => s.id !== id));
    }
  };

  const handleAddFriend = () => {
    const trimmed = friendInput.trim();
    if (trimmed && !friends.includes(trimmed)) {
      setFriends((prev) => [...prev, trimmed]);
      setFriendInput("");
    }
  };

  return (
    <div className="dot-grid-bg min-h-screen lg:h-screen lg:overflow-hidden">
      <div className="relative z-10 max-w-[1400px] mx-auto px-4 md:px-6 py-4 h-full flex flex-col gap-4">
        {/* HEADER */}
        <header className="h-14 shrink-0 flex items-center justify-between">
          <div>
            <h1 className="text-[26px] md:text-[28px] leading-[1.15] font-display font-black tracking-tight text-foreground">
              {getGreeting()}, <span className="text-primary italic">{userName}</span>
            </h1>
            <p className="text-[12px] text-muted-foreground mt-1.5 tracking-wide">Ready to Blitz?</p>
          </div>
          <button
            onClick={() => setShowFriends(true)}
            className="relative w-10 h-10 rounded-lg neu-raised flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors"
            aria-label="Friends"
          >
            <Users size={18} strokeWidth={1.5} />
            {friends.length > 0 && (
              <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-primary text-primary-foreground text-[10px] font-bold flex items-center justify-center">
                {friends.length}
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
                    <button onClick={() => setShowFriends(false)} className="text-muted-foreground hover:text-foreground"><X size={18} strokeWidth={1.5} /></button>
                  </div>
                  <div className="flex gap-3 mb-4">
                    <input type="text" value={friendInput} onChange={(e) => setFriendInput(e.target.value)} onKeyDown={(e) => e.key === "Enter" && handleAddFriend()} placeholder="Username or email…" className="flex-1 bg-secondary border border-border rounded-lg px-4 py-2.5 text-small text-foreground focus:outline-none focus:ring-1 focus:ring-ring" />
                    <BlitzButton size="sm" onClick={handleAddFriend}><UserPlus size={14} strokeWidth={1.5} /> Add</BlitzButton>
                  </div>
                  {friends.length === 0 ? (
                    <p className="text-small text-muted-foreground text-center py-4">No friends yet.</p>
                  ) : (
                    <div className="space-y-2">
                      {friends.map((f) => (
                        <div key={f} className="flex items-center gap-3 border border-border rounded-lg px-3 py-2">
                          <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                            <span className="text-micro text-primary font-semibold">{f[0].toUpperCase()}</span>
                          </div>
                          <span className="text-small text-foreground">{f}</span>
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
                <p className="text-small text-muted-foreground mt-2 leading-relaxed">Upload content, enter a topic, or ask anything.</p>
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
                      placeholder="e.g. Physics…"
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
                          onClick={() => !isConfirming && navigate("/session")}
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
              <StatsBar sessions={stats.sessions} minutes={stats.minutes} questions={stats.questions} />
            </div>
            <div className="min-h-0">
              <ActivityHeatmap />
            </div>
            <div className="neu-raised rounded-2xl p-4 relative overflow-hidden">
              <span className="ghost-text -right-4 -top-2 text-foreground">BLITZ</span>
              <div className="relative z-10 space-y-3">
                <StreakWidget streak={stats.streak} />
                <XPBadge xp={stats.xp} />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
