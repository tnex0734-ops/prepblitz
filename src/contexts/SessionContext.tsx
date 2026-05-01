import { createContext, useContext, useEffect, useState, useCallback, ReactNode } from "react";
import { supabase } from "@/integrations/supabase/client";

export interface ActiveSession {
  sessionId: string;
  subjectId: string | null;
  subjectName: string | null;
  mode: "fast" | "deep";
}

interface Ctx {
  active: ActiveSession | null;
  setActive: (s: ActiveSession | null) => void;
  loadFromStorage: () => Promise<void>;
}

const SessionContext = createContext<Ctx>({
  active: null,
  setActive: () => {},
  loadFromStorage: async () => {},
});

const KEY = "activeSessionId";

export function SessionProvider({ children }: { children: ReactNode }) {
  const [active, setActiveState] = useState<ActiveSession | null>(null);

  const setActive = useCallback((s: ActiveSession | null) => {
    setActiveState(s);
    if (s) localStorage.setItem(KEY, s.sessionId);
    else localStorage.removeItem(KEY);
  }, []);

  const loadFromStorage = useCallback(async () => {
    const id = localStorage.getItem(KEY);
    if (!id) return;
    const { data: s } = await supabase
      .from("sessions")
      .select("id, subject_id, mode, subjects(name)")
      .eq("id", id)
      .maybeSingle();
    if (s) {
      setActiveState({
        sessionId: s.id,
        subjectId: s.subject_id,
        subjectName: (s as any).subjects?.name || null,
        mode: (s.mode as "fast" | "deep") || "fast",
      });
    }
  }, []);

  useEffect(() => {
    loadFromStorage();
  }, [loadFromStorage]);

  return (
    <SessionContext.Provider value={{ active, setActive, loadFromStorage }}>
      {children}
    </SessionContext.Provider>
  );
}

export const useActiveSession = () => useContext(SessionContext);
