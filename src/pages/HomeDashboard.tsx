import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowRight, Plus, Users, X, UserPlus, Clock, HelpCircle, BookOpen } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import BlitzButton from "@/components/BlitzButton";
import BlitzCard from "@/components/BlitzCard";
import StatCard from "@/components/StatCard";
import ActivityHeatmap from "@/components/ActivityHeatmap";
import StreakWidget from "@/components/StreakWidget";
import subjectsGlow from "@/assets/subjects-glow.png";
import XPBadge from "@/components/XPBadge";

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

      // Profile
      const { data: profile } = await supabase.from("profiles").select("name, streak, xp").eq("user_id", user.id).maybeSingle();
      if (profile?.name) setUserName(profile.name.split(" ")[0]);
      
      // Subjects
      const { data: subs } = await supabase.from("subjects").select("id, name").eq("user_id", user.id);
      if (subs) setSubjects(subs);

      // Today's stats
      const today = new Date().toISOString().split("T")[0];
      const { data: sessions } = await supabase.from("sessions").select("duration, xp_earned").eq("user_id", user.id).gte("created_at", today);
      const { count: qCount } = await supabase.from("quiz_questions").select("id", { count: "exact", head: true }).eq("user_id", user.id).gte("created_at", today);

      const totalMin = (sessions || []).reduce((a, s) => a + (s.duration || 0), 0);
      setStats({
        sessions: sessions?.length || 0,
        questions: qCount || 0,
        minutes: Math.round(totalMin / 60),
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
      setSubjects((prev) => [...prev, { id: data.id, name: data.name }]);
      setNewSubject("");
      setShowInput(false);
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
    <div className="max-w-6xl mx-auto px-4 md:px-8 py-8 space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-display-m text-foreground tracking-tighter font-display font-black">
            {getGreeting()}, <span className="text-primary italic">{userName}</span>
          </h1>
          <p className="text-small text-muted-foreground mt-1">Ready to Blitz?</p>
        </div>
        <button
          onClick={() => setShowFriends(true)}
          className="relative w-10 h-10 rounded-lg border border-border flex items-center justify-center text-muted-foreground hover:text-foreground hover:border-primary/30 transition-colors"
          aria-label="Friends"
        >
          <Users size={20} strokeWidth={1.5} />
          {friends.length > 0 && (
            <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-primary text-primary-foreground text-[10px] font-bold flex items-center justify-center">
              {friends.length}
            </span>
          )}
        </button>
      </div>

      {/* Friends Panel */}
      <AnimatePresence>
        {showFriends && (
          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden">
            <BlitzCard hoverable={false}>
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-subheading font-semibold text-foreground">Friends</h3>
                <button onClick={() => setShowFriends(false)} className="text-muted-foreground hover:text-foreground transition-colors"><X size={18} strokeWidth={1.5} /></button>
              </div>
              <div className="flex gap-3 mb-4">
                <input type="text" value={friendInput} onChange={(e) => setFriendInput(e.target.value)} onKeyDown={(e) => e.key === "Enter" && handleAddFriend()} placeholder="Add friend by username or email..." className="flex-1 bg-secondary border border-border rounded-lg px-4 py-2.5 text-small text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-ring transition-all" />
                <BlitzButton size="sm" onClick={handleAddFriend} className="shrink-0"><UserPlus size={14} strokeWidth={1.5} /> Add</BlitzButton>
              </div>
              {friends.length === 0 ? (
                <p className="text-small text-muted-foreground text-center py-4">No friends added yet.</p>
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
        )}
      </AnimatePresence>

      {/* Two-Column Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        {/* LEFT COLUMN */}
        <div className="lg:col-span-3 space-y-6">
          {/* Start Session CTA */}
          <div className="relative bg-card border border-border rounded-lg p-6 overflow-hidden">
            <span className="ghost-text right-4 bottom-0 text-foreground">GO</span>
            <div className="relative z-10">
              <h2 className="text-heading text-foreground tracking-tighter mb-1 font-display font-black">Start a New Session</h2>
              <p className="text-small text-muted-foreground mb-5">Upload content, enter a topic, or ask anything.</p>
              <BlitzButton onClick={() => navigate("/session")} className="animate-pulse-cta">
                Start Session <ArrowRight size={16} strokeWidth={1.5} />
              </BlitzButton>
            </div>
          </div>

          {/* Subjects */}
          <div className="relative bg-card border border-border rounded-lg p-6 overflow-hidden">
            <img
              src={subjectsGlow}
              alt=""
              aria-hidden="true"
              loading="lazy"
              width={768}
              height={768}
              className="pointer-events-none select-none absolute -right-8 -bottom-10 w-64 h-64 opacity-40 mix-blend-screen [filter:drop-shadow(0_0_30px_hsl(var(--primary)/0.8))_drop-shadow(0_0_60px_hsl(var(--primary)/0.5))]"
            />
            <div className="relative z-10">
              <div className="flex items-center justify-between mb-5 gap-3">
                <div>
                  <h2 className="text-heading text-foreground tracking-tighter font-display font-black">Your Subjects</h2>
                  <p className="text-small text-muted-foreground mt-1">Track progress across topics you're learning.</p>
                </div>
                <BlitzButton onClick={() => setShowInput(true)} className="shrink-0">
                  <Plus size={16} strokeWidth={1.5} /> Add Subject
                </BlitzButton>
              </div>

              {showInput && (
                <div className="flex gap-2 mb-4">
                  <input type="text" value={newSubject} onChange={(e) => setNewSubject(e.target.value)} onKeyDown={(e) => e.key === "Enter" && handleAddSubject()} placeholder="e.g. Physics, Chemistry..." autoFocus className="flex-1 min-w-0 bg-secondary border border-border rounded-lg px-4 py-2.5 text-body text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-ring transition-all" />
                  <BlitzButton size="sm" onClick={handleAddSubject} className="shrink-0">Add</BlitzButton>
                  <BlitzButton size="sm" variant="ghost" onClick={() => { setShowInput(false); setNewSubject(""); }} className="shrink-0">Cancel</BlitzButton>
                </div>
              )}

              {subjects.length === 0 && !showInput ? (
                <div className="border border-border border-dashed rounded-lg p-8 text-center">
                  <p className="text-small text-muted-foreground mb-3">No subjects yet.</p>
                  <BlitzButton size="sm" onClick={() => setShowInput(true)}>
                    <Plus size={14} strokeWidth={1.5} /> Add Your First Subject
                  </BlitzButton>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-3">
                  {subjects.map((sub) => (
                    <div
                      key={sub.id}
                      onClick={() => navigate("/session")}
                      className="bg-secondary border border-border rounded-lg p-4 cursor-pointer hover:border-primary/30 transition-colors"
                    >
                      <p className="text-body font-semibold text-foreground mb-1">{sub.name}</p>
                      <div className="h-1 bg-background rounded-full overflow-hidden mt-3">
                        <div className="h-full bg-primary rounded-full w-0" />
                      </div>
                      <p className="text-micro text-muted-foreground mt-2">0% complete</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Rank */}
          <div className="bg-card border border-border rounded-lg p-5 relative overflow-hidden">
            <span className="ghost-text -right-4 -top-2 text-foreground">BLITZ</span>
            <div className="relative z-10">
              <StreakWidget streak={stats.streak} />
              <div className="mt-3">
                <XPBadge xp={stats.xp} />
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN */}
        <div className="lg:col-span-2 space-y-4">
          {/* Stat Cards */}
          <StatCard label="SESSIONS" value={stats.sessions} />
          <StatCard label="MINUTES" value={stats.minutes} suffix="m" />
          <StatCard label="QUESTIONS" value={stats.questions} />

          {/* Heatmap */}
          <ActivityHeatmap />
        </div>
      </div>
    </div>
  );
}
