import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";

interface DayData {
  date: string;
  count: number;
}

const WEEKS = 24;
const DAYS = WEEKS * 7;

export default function ActivityHeatmap() {
  const [data, setData] = useState<DayData[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchSessions() {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        // Build empty grid for new users
        const days: DayData[] = [];
        for (let i = DAYS - 1; i >= 0; i--) {
          const d = new Date();
          d.setDate(d.getDate() - i);
          days.push({ date: d.toISOString().split("T")[0], count: 0 });
        }
        setData(days);
        setLoading(false);
        return;
      }

      const start = new Date();
      start.setDate(start.getDate() - (DAYS - 1));

      const { data: sessions } = await supabase
        .from("sessions")
        .select("created_at")
        .eq("user_id", user.id)
        .gte("created_at", start.toISOString());

      const counts: Record<string, number> = {};
      (sessions || []).forEach((s) => {
        const date = s.created_at.split("T")[0];
        counts[date] = (counts[date] || 0) + 1;
      });

      const days: DayData[] = [];
      for (let i = DAYS - 1; i >= 0; i--) {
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

  function intensityClass(count: number): string {
    if (count === 0) return "bg-heatmap-0";
    if (count === 1) return "bg-heatmap-1";
    if (count === 2) return "bg-heatmap-2";
    if (count === 3) return "bg-heatmap-3";
    return "bg-heatmap-4";
  }

  const todayKey = new Date().toISOString().split("T")[0];
  const dayLabels = ["", "M", "", "W", "", "F", ""];
  const monthLabels = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

  // Arrange into weeks (columns of 7)
  const weeks: DayData[][] = [];
  for (let i = 0; i < data.length; i += 7) {
    weeks.push(data.slice(i, i + 7));
  }

  // Build month label row: show month name on the first week of each month
  const monthRow: (string | null)[] = weeks.map((w, idx) => {
    const first = w[0];
    if (!first) return null;
    const d = new Date(first.date);
    if (d.getDate() <= 7 || idx === 0) return monthLabels[d.getMonth()];
    return null;
  });

  if (loading) {
    return (
      <div className="neu-raised rounded-2xl p-4 h-full flex items-center justify-center">
        <p className="text-micro text-muted-foreground">Loading activity…</p>
      </div>
    );
  }

  return (
    <div className="neu-raised rounded-2xl p-5 h-full flex flex-col overflow-hidden">
      <div className="flex items-center justify-between mb-4 shrink-0">
        <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-foreground/80">
          Activity
        </p>
        <p className="text-[11px] text-muted-foreground">Last 24 weeks</p>
      </div>

      <div className="flex-1 flex flex-col justify-center min-h-0 overflow-hidden">
        {/* Month labels */}
        <div
          className="grid mb-1.5"
          style={{
            gridTemplateColumns: `20px repeat(${weeks.length}, minmax(0, 1fr))`,
            columnGap: "4px",
          }}
        >
          <div />
          {monthRow.map((m, i) => (
            <div key={i} className="text-[11px] font-medium text-foreground/70 leading-none truncate">
              {m || ""}
            </div>
          ))}
        </div>

        <div
          className="grid w-full"
          style={{
            gridTemplateColumns: `20px repeat(${weeks.length}, minmax(0, 1fr))`,
            columnGap: "4px",
          }}
        >
          {/* Day labels column */}
          <div className="flex flex-col gap-[4px]">
            {dayLabels.map((d, i) => (
              <div key={i} className="aspect-square flex items-center justify-end">
                <span className="text-[11px] font-medium text-foreground/70 leading-none">{d}</span>
              </div>
            ))}
          </div>
          {/* Weeks */}
          {weeks.map((week, wi) => (
            <div key={wi} className="flex flex-col gap-[4px] min-w-0">
              {week.map((day) => {
                const isToday = day.date === todayKey;
                return (
                  <div
                    key={day.date}
                    className={`w-full aspect-square rounded-[3px] ${intensityClass(day.count)} ${isToday ? "ring-[1.5px] ring-foreground/80" : ""} hover:ring-1 hover:ring-primary/60 transition-shadow cursor-pointer`}
                    title={`${new Date(day.date).toDateString()} · ${day.count} session${day.count !== 1 ? "s" : ""}`}
                  />
                );
              })}
            </div>
          ))}
        </div>
      </div>

      {/* Legend */}
      <div className="flex items-center justify-end gap-1.5 mt-3 shrink-0">
        <span className="text-[11px] text-muted-foreground">Less</span>
        <div className="w-[12px] h-[12px] rounded-[3px] bg-heatmap-0" />
        <div className="w-[12px] h-[12px] rounded-[3px] bg-heatmap-1" />
        <div className="w-[12px] h-[12px] rounded-[3px] bg-heatmap-2" />
        <div className="w-[12px] h-[12px] rounded-[3px] bg-heatmap-3" />
        <div className="w-[12px] h-[12px] rounded-[3px] bg-heatmap-4" />
        <span className="text-[11px] text-muted-foreground">More</span>
      </div>
    </div>
  );
}
