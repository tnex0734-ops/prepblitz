import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowRight, Plus, Users, X, UserPlus, Trash2 } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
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

export default function HomeDashboard() {
  const navigate = useNavigate();
  const [subjects, setSubjects] = useState<{ id: string; name: string }[]>([]);
  const [showInput, setShowInput] = useState(false);
  const [newSubject, setNewSubject] = useState("");
  const [showFriends, setShowFriends] = useState(false);
  const [friends, setFriends] = useState<string[]>([]);
  const [friendInput, setFriendInput] = useState("");
  const [userName, setUserName] = useState("Student");
  const [stats, setStats] = useState({ sessions: 0, questions: 0, minutes: 0, streak: 0, xp: 0 });

  useEffect(() => {
    async function load() {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data: profile } = await supabase.from("profiles").select("name, streak, xp").eq("user_id", user.id).maybeSingle();
      if (profile?.name) setUserName(profile.name.split(" ")[0]);

      const { data: subs } = await supabase.from("subjects").select("id, name").eq("user_id", user.id).order("created_at", { ascending: false });
      if (subs) setSubjects(subs);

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
    }
    load();
  }, []);

  const handleAddSubject = async () => {
    const trimmed = newSubject.trim();
    if (!trimmed) return;
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;
    const { data, error } = await supabase.from("subjects").insert({ name: trimmed, user_id: user.id }).select().single();
    if (data && !error) {
      setSubjects((prev) => [{ id: data.id, name: data.name }, ...prev]);
      setNewSubject("");
      setShowInput(false);
    }
  };

  const handleDeleteSubject = async (id: string) => {
    const { error } = await supabase.from("subjects").delete().eq("id", id);
    if (!error) setSubjects((prev) => prev.filter((s) => s.id !== id));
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
        {/* HEADER — 56px */}
        <header className="h-14 shrink-0 flex items-center justify-between">
          <div>
            <h1 className="text-[26px] md:text-[28px] leading-none font-display font-black tracking-tighter text-foreground">
              {getGreeting()}, <span className="text-primary italic">{userName}</span>
            </h1>
            <p className="text-[11px] text-muted-foreground mt-0.5">Ready to Blitz?</p>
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

        {/* MAIN GRID — fills remaining viewport on desktop, stacks on mobile */}
        <div className="flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-[58fr_42fr] gap-4">
          {/* LEFT COLUMN: Start Session (35%) + Subjects (65%) */}
          <div className="grid grid-rows-1 lg:grid-rows-[35fr_65fr] gap-3 min-h-0">
            {/* Start Session */}
            <div className="neu-raised rounded-2xl p-5 relative overflow-hidden flex flex-col justify-between min-h-[180px]">
              <span className="ghost-text right-4 bottom-0 text-foreground">GO</span>
              <div className="relative z-10">
                <h2 className="text-[22px] leading-tight font-display font-black tracking-tighter text-foreground">
                  Start a New Session
                </h2>
                <p className="text-small text-muted-foreground mt-1">Upload content, enter a topic, or ask anything.</p>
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
                  <h2 className="text-[20px] leading-tight font-display font-black tracking-tighter text-foreground">Your Subjects</h2>
                  <p className="text-[11px] text-muted-foreground">Track topics you're learning.</p>
                </div>
                <BlitzButton size="sm" onClick={() => setShowInput(true)} className="shrink-0">
                  <Plus size={14} strokeWidth={1.5} /> Add Subject
                </BlitzButton>
              </div>

              {showInput && (
                <div className="relative z-10 flex gap-2 mb-3 shrink-0">
                  <input type="text" value={newSubject} onChange={(e) => setNewSubject(e.target.value)} onKeyDown={(e) => e.key === "Enter" && handleAddSubject()} placeholder="e.g. Physics…" autoFocus className="flex-1 min-w-0 bg-secondary border border-border rounded-lg px-3 py-2 text-small text-foreground focus:outline-none focus:ring-1 focus:ring-ring" />
                  <BlitzButton size="sm" onClick={handleAddSubject}>Add</BlitzButton>
                  <BlitzButton size="sm" variant="ghost" onClick={() => { setShowInput(false); setNewSubject(""); }}>Cancel</BlitzButton>
                </div>
              )}

              <div className="relative z-10 flex-1 min-h-0 overflow-auto">
                {subjects.length === 0 && !showInput ? (
                  <div className="border border-border border-dashed rounded-lg p-6 text-center h-full flex flex-col items-center justify-center">
                    <p className="text-small text-muted-foreground mb-3">No subjects yet.</p>
                    <BlitzButton size="sm" onClick={() => setShowInput(true)}>
                      <Plus size={14} strokeWidth={1.5} /> Add Your First
                    </BlitzButton>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 gap-2">
                    {subjects.map((sub) => (
                      <div
                        key={sub.id}
                        onClick={() => navigate("/session")}
                        className="group relative bg-secondary border border-border rounded-lg p-3 cursor-pointer hover:border-primary/30 transition-colors"
                      >
                        <button
                          onClick={(e) => { e.stopPropagation(); handleDeleteSubject(sub.id); }}
                          className="absolute top-1.5 right-1.5 opacity-0 group-hover:opacity-100 transition-opacity text-muted-foreground hover:text-destructive p-1"
                          aria-label="Delete subject"
                        >
                          <Trash2 size={12} strokeWidth={1.5} />
                        </button>
                        <p className="text-small font-semibold text-foreground truncate pr-4">{sub.name}</p>
                        <div className="h-1 bg-background rounded-full overflow-hidden mt-2">
                          <div className="h-full bg-primary rounded-full w-0" />
                        </div>
                        <p className="text-[10px] text-muted-foreground mt-1.5">0% complete</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* RIGHT COLUMN: Stats (15%) + Heatmap (55%) + Rank (30%) */}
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
