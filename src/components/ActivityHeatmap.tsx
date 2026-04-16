import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";

interface DayData {
  date: string;
  count: number;
}

export default function ActivityHeatmap() {
  const [data, setData] = useState<DayData[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchSessions() {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) { setLoading(false); return; }

      const thirteenWeeksAgo = new Date();
      thirteenWeeksAgo.setDate(thirteenWeeksAgo.getDate() - 91);

      const { data: sessions } = await supabase
        .from("sessions")
        .select("created_at")
        .eq("user_id", user.id)
        .gte("created_at", thirteenWeeksAgo.toISOString());

      // Aggregate by date
      const counts: Record<string, number> = {};
      (sessions || []).forEach((s) => {
        const date = s.created_at.split("T")[0];
        counts[date] = (counts[date] || 0) + 1;
      });

      // Build 91-day grid
      const days: DayData[] = [];
      for (let i = 90; i >= 0; i--) {
        const d = new Date();
        d.setDate(d.getDate() - i);
        const key = d.toISOString().split("T")[0];
        days.push({ date: key, count: counts[key] || 0 });
      }
      setData(days);
      setLoading(false);
    }
    fetchSessions();
  }, []);

  const maxCount = Math.max(...data.map(d => d.count), 1);

  function getIntensity(count: number): string {
    if (count === 0) return "bg-secondary";
    const ratio = count / maxCount;
    if (ratio < 0.3) return "bg-primary/30";
    if (ratio < 0.6) return "bg-primary/60";
    return "bg-primary";
  }

  const dayLabels = ["M", "", "W", "", "F", "", ""];

  // Arrange into weeks (columns)
  const weeks: DayData[][] = [];
  for (let i = 0; i < data.length; i += 7) {
    weeks.push(data.slice(i, i + 7));
  }

  if (loading) {
    return (
      <div className="bg-card border border-border rounded-lg p-5">
        <p className="text-micro text-muted-foreground">Loading activity...</p>
      </div>
    );
  }

  return (
    <div className="bg-card border border-border rounded-lg p-5">
      <p className="text-micro text-muted-foreground mb-4">ACTIVITY</p>
      <div className="flex gap-1">
        {/* Day labels */}
        <div className="flex flex-col gap-1 mr-1">
          {dayLabels.map((label, i) => (
            <div key={i} className="w-3 h-3 flex items-center justify-center">
              <span className="text-[8px] text-muted-foreground leading-none">{label}</span>
            </div>
          ))}
        </div>
        {/* Weeks */}
        {weeks.map((week, wi) => (
          <div key={wi} className="flex flex-col gap-1">
            {week.map((day, di) => (
              <div
                key={di}
                className={`w-3 h-3 rounded-sm ${getIntensity(day.count)} transition-colors`}
                title={`${day.date}: ${day.count} session${day.count !== 1 ? "s" : ""}`}
              />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
