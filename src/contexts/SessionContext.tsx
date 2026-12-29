import { createContext, useContext, useEffect, useState, useCallback, ReactNode } from "react";
import { demoStore } from "@/lib/demoStore";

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
    try {
      if (s) localStorage.setItem(KEY, s.sessionId);
      else localStorage.removeItem(KEY);
    } catch {
      // Ignore storage errors
    }
  }, []);

  const loadFromStorage = useCallback(async () => {
    const state = demoStore.getState();
    let id: string | null = null;
    try {
      id = localStorage.getItem(KEY);
    } catch {
      id = null;
    }
    const session = (id && state.sessions.find((s) => s.id === id)) || state.sessions[0] || null;
    if (session) {
      setActiveState({
        sessionId: session.id,
        subjectId: session.subject_id,
        subjectName: session.subject_name,
        mode: session.mode || "fast",
      });
      try {
        localStorage.setItem(KEY, session.id);
      } catch {
        // Ignore storage errors
      }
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
