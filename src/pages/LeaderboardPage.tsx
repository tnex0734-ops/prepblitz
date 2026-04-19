import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Users, UserPlus, Trophy, Check, X, Search, Loader2 } from "lucide-react";
import LeaderboardRow from "@/components/LeaderboardRow";
import BlitzButton from "@/components/BlitzButton";
import BlitzCard from "@/components/BlitzCard";
import { cn } from "@/lib/utils";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "@/hooks/use-toast";

const tabs = ["Weekly", "All-time", "Subject-wise"] as const;

interface FriendProfile {
  user_id: string;
  name: string | null;
  avatar_url: string | null;
  xp: number;
  level: number;
  streak: number;
  friendshipId: string;
  status: string;
  isIncoming: boolean;
}

interface SubjectGroup {
  name: string;
  members: { user_id: string; name: string | null; xp: number }[];
}

export default function LeaderboardPage() {
  const [activeTab, setActiveTab] = useState<typeof tabs[number]>("Weekly");
  const [me, setMe] = useState<{ id: string; name: string; xp: number; avatar: string | null } | null>(null);
  const [friends, setFriends] = useState<FriendProfile[]>([]);
  const [pending, setPending] = useState<FriendProfile[]>([]);
  const [subjectGroups, setSubjectGroups] = useState<SubjectGroup[]>([]);
  const [showAddFriend, setShowAddFriend] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<{ user_id: string; name: string | null; avatar_url: string | null }[]>([]);
  const [searching, setSearching] = useState(false);
  const [loading, setLoading] = useState(true);

  const loadAll = useCallback(async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) { setLoading(false); return; }

    const { data: myProfile } = await supabase
      .from("profiles")
      .select("name, avatar_url, xp")
      .eq("user_id", user.id)
      .maybeSingle();

    setMe({ id: user.id, name: myProfile?.name || "You", xp: myProfile?.xp || 0, avatar: myProfile?.avatar_url || null });

    // Fetch all friendship rows involving me
    const { data: links } = await supabase
      .from("friendships")
      .select("id, user_id, friend_id, status")
      .or(`user_id.eq.${user.id},friend_id.eq.${user.id}`);

    if (!links || links.length === 0) {
      setFriends([]);
      setPending([]);
      setSubjectGroups([]);
      setLoading(false);
      return;
    }

    const otherIds = links.map((l) => (l.user_id === user.id ? l.friend_id : l.user_id));
    const { data: profiles } = await supabase
      .from("profiles")
      .select("user_id, name, avatar_url, xp, level, streak")
      .in("user_id", otherIds);

    const profileMap = new Map((profiles || []).map((p) => [p.user_id, p]));

    const accepted: FriendProfile[] = [];
    const pendingList: FriendProfile[] = [];
    for (const l of links) {
      const otherId = l.user_id === user.id ? l.friend_id : l.user_id;
      const p = profileMap.get(otherId);
      const f: FriendProfile = {
        user_id: otherId,
        name: p?.name || "Anonymous",
        avatar_url: p?.avatar_url || null,
        xp: p?.xp || 0,
        level: p?.level || 1,
        streak: p?.streak || 0,
        friendshipId: l.id,
        status: l.status,
        isIncoming: l.friend_id === user.id && l.status === "pending",
      };
      if (l.status === "accepted") accepted.push(f);
      else if (l.status === "pending") pendingList.push(f);
    }
    setFriends(accepted);
    setPending(pendingList);

    // Subject-wise: group friends + me by shared subjects (by name)
    const allUserIds = [user.id, ...accepted.map((f) => f.user_id)];
    const { data: subjects } = await supabase
      .from("subjects")
      .select("name, user_id")
      .in("user_id", allUserIds);

    if (subjects) {
      const groups = new Map<string, Set<string>>();
      for (const s of subjects) {
        if (!groups.has(s.name)) groups.set(s.name, new Set());
        groups.get(s.name)!.add(s.user_id);
      }
      const sharedGroups: SubjectGroup[] = [];
      for (const [name, userSet] of groups) {
        if (userSet.size < 2) continue;
        const members = Array.from(userSet).map((uid) => {
          if (uid === user.id) return { user_id: uid, name: myProfile?.name || "You", xp: myProfile?.xp || 0 };
          const f = accepted.find((fr) => fr.user_id === uid);
          return { user_id: uid, name: f?.name || "Friend", xp: f?.xp || 0 };
        }).sort((a, b) => b.xp - a.xp);
        sharedGroups.push({ name, members });
      }
      setSubjectGroups(sharedGroups);
    }

    setLoading(false);
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  // Search by name (case-insensitive)
  useEffect(() => {
    const q = searchQuery.trim();
    if (q.length < 2) { setSearchResults([]); return; }
    let cancelled = false;
    setSearching(true);
    const t = setTimeout(async () => {
      const { data: { user } } = await supabase.auth.getUser();
      const { data } = await supabase
        .from("profiles")
        .select("user_id, name, avatar_url")
        .ilike("name", `%${q}%`)
        .limit(8);
      if (cancelled) return;
      const filtered = (data || []).filter((p) => p.user_id !== user?.id);
      setSearchResults(filtered);
      setSearching(false);
    }, 300);
    return () => { cancelled = true; clearTimeout(t); };
  }, [searchQuery]);

  const sendRequest = async (targetId: string) => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;
    // Check existing
    const exists = [...friends, ...pending].find((f) => f.user_id === targetId);
    if (exists) {
      toast({ title: "Already connected", description: "Friend request already exists." });
      return;
    }
    const { error } = await supabase.from("friendships").insert({
      user_id: user.id,
      friend_id: targetId,
      status: "pending",
    });
    if (error) {
      toast({ title: "Failed", description: error.message, variant: "destructive" });
      return;
    }
    toast({ title: "Request sent" });
    setSearchQuery("");
    setSearchResults([]);
    loadAll();
  };

  const acceptRequest = async (friendshipId: string) => {
    const { error } = await supabase.from("friendships").update({ status: "accepted" }).eq("id", friendshipId);
    if (error) {
      toast({ title: "Failed", description: error.message, variant: "destructive" });
      return;
    }
    loadAll();
  };

  const declineRequest = async (friendshipId: string) => {
    const { error } = await supabase.from("friendships").update({ status: "declined" }).eq("id", friendshipId);
    if (error) {
      toast({ title: "Failed", description: error.message, variant: "destructive" });
      return;
    }
    loadAll();
  };

  // Build leaderboard rows for current tab
  const leaderboard = (() => {
    if (!me) return [];
    const all = [{ user_id: me.id, name: me.name, avatar_url: me.avatar, xp: me.xp, isMe: true }, ...friends.map((f) => ({ user_id: f.user_id, name: f.name, avatar_url: f.avatar_url, xp: f.xp, isMe: false }))];
    return all.sort((a, b) => b.xp - a.xp);
  })();

  return (
    <div className="max-w-2xl mx-auto px-4 md:px-8 py-8 space-y-6">
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-display-m text-foreground mb-2">Leaderboard</h1>
        <p className="text-body text-muted-foreground">See how you stack up against friends.</p>
      </motion.div>

      {pending.filter((p) => p.isIncoming).length > 0 && (
        <BlitzCard hoverable={false}>
          <h3 className="text-small font-semibold text-foreground mb-3">Friend Requests</h3>
          <div className="space-y-2">
            {pending.filter((p) => p.isIncoming).map((p) => (
              <div key={p.friendshipId} className="flex items-center gap-3 p-2 rounded-lg bg-secondary/50">
                <div className="w-8 h-8 rounded-full bg-muted flex items-center justify-center text-xs font-medium text-muted-foreground overflow-hidden">
                  {p.avatar_url ? <img src={p.avatar_url} alt="" className="w-full h-full object-cover" /> : (p.name?.[0] || "?").toUpperCase()}
                </div>
                <span className="flex-1 text-small text-foreground">{p.name}</span>
                <button onClick={() => acceptRequest(p.friendshipId)} className="p-1.5 rounded-md bg-primary/20 text-primary hover:bg-primary/30 transition-colors" aria-label="Accept">
                  <Check size={14} strokeWidth={2} />
                </button>
                <button onClick={() => declineRequest(p.friendshipId)} className="p-1.5 rounded-md bg-secondary text-muted-foreground hover:text-foreground transition-colors" aria-label="Decline">
                  <X size={14} strokeWidth={2} />
                </button>
              </div>
            ))}
          </div>
        </BlitzCard>
      )}

      <div className="flex gap-1 bg-card border border-border rounded-xl p-1">
        {tabs.map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={cn(
              "flex-1 py-2.5 rounded-lg text-small font-medium transition-colors duration-200",
              activeTab === tab
                ? "bg-primary text-primary-foreground"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            {tab}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex justify-center py-12">
          <Loader2 size={20} strokeWidth={1.5} className="animate-spin text-muted-foreground" />
        </div>
      ) : activeTab === "Subject-wise" ? (
        subjectGroups.length === 0 ? (
          <BlitzCard hoverable={false} className="text-center py-8">
            <p className="text-small text-muted-foreground">No shared subjects yet. Add a subject your friends also study.</p>
          </BlitzCard>
        ) : (
          <div className="space-y-4">
            {subjectGroups.map((g) => (
              <BlitzCard key={g.name} hoverable={false}>
                <h3 className="text-small font-semibold text-primary mb-3">{g.name}</h3>
                <div className="space-y-2">
                  {g.members.map((m, i) => (
                    <LeaderboardRow
                      key={m.user_id}
                      rank={i + 1}
                      name={m.name || "Friend"}
                      level={`Level ${Math.floor(m.xp / 100) + 1}`}
                      score={m.xp}
                      isCurrentUser={m.user_id === me?.id}
                      index={i}
                    />
                  ))}
                </div>
              </BlitzCard>
            ))}
          </div>
        )
      ) : friends.length === 0 ? (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
          <BlitzCard hoverable={false} className="flex flex-col items-center py-12">
            <div className="relative mb-6">
              <div className="w-24 h-24 rounded-full bg-primary/10 flex items-center justify-center">
                <Trophy size={40} strokeWidth={1.5} className="text-primary" />
              </div>
              <motion.div
                className="absolute -top-1 -right-1 w-10 h-10 rounded-full bg-card border-2 border-border flex items-center justify-center"
                animate={{ y: [0, -3, 0] }}
                transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
              >
                <Users size={18} strokeWidth={1.5} className="text-muted-foreground" />
              </motion.div>
            </div>
            <h3 className="text-heading font-semibold text-foreground mb-2">No friends yet</h3>
            <p className="text-small text-muted-foreground text-center max-w-xs mb-6">
              Add friends to compete on the leaderboard. Compare scores, streaks, and study time.
            </p>
            <BlitzButton onClick={() => setShowAddFriend(true)}>
              <UserPlus size={16} strokeWidth={1.5} /> Add Friends
            </BlitzButton>
          </BlitzCard>
        </motion.div>
      ) : (
        <div className="space-y-2">
          {leaderboard.map((row, i) => (
            <LeaderboardRow
              key={row.user_id}
              rank={i + 1}
              name={row.name || "Friend"}
              level={`Level ${Math.floor(row.xp / 100) + 1}`}
              score={row.xp}
              avatarUrl={row.avatar_url || undefined}
              isCurrentUser={row.isMe}
              index={i}
            />
          ))}
          <div className="pt-2">
            <BlitzButton size="sm" variant="secondary" onClick={() => setShowAddFriend(true)}>
              <UserPlus size={14} strokeWidth={1.5} /> Add More Friends
            </BlitzButton>
          </div>
        </div>
      )}

      {/* Add Friend Dialog */}
      <AnimatePresence>
        {showAddFriend && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden"
          >
            <BlitzCard hoverable={false}>
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-subheading font-semibold text-foreground">Find Friends</h3>
                <button onClick={() => { setShowAddFriend(false); setSearchQuery(""); setSearchResults([]); }} className="text-muted-foreground hover:text-foreground">
                  <X size={16} strokeWidth={1.5} />
                </button>
              </div>
              <div className="relative">
                <Search size={14} strokeWidth={1.5} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search by name..."
                  autoFocus
                  className="w-full bg-secondary border border-border rounded-lg pl-9 pr-4 py-2.5 text-small text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring transition-all"
                />
                {searching && <Loader2 size={14} strokeWidth={1.5} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground animate-spin" />}
              </div>
              {searchResults.length > 0 && (
                <div className="mt-3 space-y-1 max-h-64 overflow-y-auto">
                  {searchResults.map((r) => (
                    <div key={r.user_id} className="flex items-center gap-3 p-2 rounded-lg hover:bg-secondary/50 transition-colors">
                      <div className="w-8 h-8 rounded-full bg-muted flex items-center justify-center text-xs font-medium text-muted-foreground overflow-hidden">
                        {r.avatar_url ? <img src={r.avatar_url} alt="" className="w-full h-full object-cover" /> : (r.name?.[0] || "?").toUpperCase()}
                      </div>
                      <span className="flex-1 text-small text-foreground truncate">{r.name || "Anonymous"}</span>
                      <BlitzButton size="sm" onClick={() => sendRequest(r.user_id)}>
                        <UserPlus size={12} strokeWidth={1.5} /> Add
                      </BlitzButton>
                    </div>
                  ))}
                </div>
              )}
              {searchQuery.length >= 2 && !searching && searchResults.length === 0 && (
                <p className="mt-3 text-small text-muted-foreground text-center py-4">No users found.</p>
              )}
            </BlitzCard>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
