import { useSyncExternalStore } from "react";
import {
  DEMO_DOCS,
  INITIAL_CHATS,
  INITIAL_FLASHCARDS,
  INITIAL_FRIENDS,
  INITIAL_SESSIONS,
  INITIAL_SUBJECTS,
  INITIAL_UPLOADS,
  buildInitialHeatmapCounts,
  type DemoChatMessage,
  type DemoFlashcard,
  type DemoFriend,
  type DemoPreviousChat,
  type DemoSession,
  type DemoSubject,
  type DemoUpload,
} from "./demoData";

export interface DemoProfile {
  id: string;
  name: string;
  email: string;
  avatarUrl: string | null;
  xp: number;
  streak: number;
  bestStreak: number;
  totalSessions: number;
  totalQuestions: number;
  totalMinutes: number;
  todaySessions: number;
  todayQuestions: number;
  todayMinutes: number;
}

export interface DemoSettings {
  notifications: boolean;
  soundEffects: boolean;
}

export interface DemoState {
  version: 1;
  profile: DemoProfile;
  subjects: DemoSubject[];
  sessions: DemoSession[];
  uploads: DemoUpload[];
  chats: DemoPreviousChat[];
  friends: DemoFriend[];
  flashcards: DemoFlashcard[];
  heatmapCounts: Record<string, number>;
  settings: DemoSettings;
}

const STORAGE_KEY = "prepblitz_demo_v1";

function createInitialState(): DemoState {
  return {
    version: 1,
    profile: {
      id: "demo-user",
      name: "Alex Mercer",
      email: "demo@prepblitz.app",
      avatarUrl: null,
      xp: 485,
      streak: 9,
      bestStreak: 14,
      totalSessions: 18,
      totalQuestions: 142,
      totalMinutes: 410,
      todaySessions: 2,
      todayQuestions: 19,
      todayMinutes: 48,
    },
    subjects: INITIAL_SUBJECTS,
    sessions: INITIAL_SESSIONS,
    uploads: INITIAL_UPLOADS,
    chats: INITIAL_CHATS,
    friends: INITIAL_FRIENDS,
    flashcards: INITIAL_FLASHCARDS,
    heatmapCounts: buildInitialHeatmapCounts(),
    settings: {
      notifications: true,
      soundEffects: true,
    },
  };
}

function loadState(): DemoState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialState();
    const parsed = JSON.parse(raw) as DemoState;
    if (parsed && parsed.version === 1 && parsed.profile && Array.isArray(parsed.subjects)) {
      return parsed;
    }
  } catch {
    // Fall back to fresh demo data
  }
  return createInitialState();
}

let state: DemoState = loadState();
const listeners = new Set<() => void>();

function saveState(next: DemoState) {
  state = next;
  try {
    // Avoid exceeding localStorage quota on oversized user-uploaded binary data URLs
    const serializable: DemoState = {
      ...next,
      uploads: next.uploads.map((u) =>
        u.file_url.startsWith("data:") && u.file_url.length > 500_000
          ? { ...u, file_url: DEMO_DOCS[0].url }
          : u
      ),
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(serializable));
  } catch {
    // Ignore storage quota errors in demo mode
  }
  listeners.forEach((l) => l());
}

export function subscribeDemoStore(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function getDemoState(): DemoState {
  return state;
}

export function useDemoStore(): DemoState {
  return useSyncExternalStore(subscribeDemoStore, getDemoState, getDemoState);
}

function todayKey() {
  return new Date().toISOString().split("T")[0];
}

export const demoStore = {
  getState: getDemoState,

  reset() {
    try {
      localStorage.removeItem(STORAGE_KEY);
      localStorage.removeItem("activeSessionId");
    } catch {
      // Ignore storage errors
    }
    saveState(createInitialState());
  },

  updateProfile(patch: Partial<DemoProfile>) {
    saveState({
      ...state,
      profile: { ...state.profile, ...patch },
    });
  },

  updateSettings(patch: Partial<DemoSettings>) {
    saveState({
      ...state,
      settings: { ...state.settings, ...patch },
    });
  },

  awardXp(xpDelta: number, questionsDelta = 0, minutesDelta = 0) {
    const key = todayKey();
    const prevCount = state.heatmapCounts[key] || 0;
    saveState({
      ...state,
      profile: {
        ...state.profile,
        xp: state.profile.xp + xpDelta,
        totalQuestions: state.profile.totalQuestions + questionsDelta,
        todayQuestions: state.profile.todayQuestions + questionsDelta,
        totalMinutes: state.profile.totalMinutes + minutesDelta,
        todayMinutes: state.profile.todayMinutes + minutesDelta,
      },
      heatmapCounts: {
        ...state.heatmapCounts,
        [key]: Math.min(4, prevCount + (questionsDelta > 0 || minutesDelta > 0 ? 1 : 0)),
      },
    });
  },

  addSubject(name: string, subjectType: string): DemoSubject {
    const sessionId = `sess-${crypto.randomUUID().slice(0, 8)}`;
    const subjectId = `subj-${crypto.randomUUID().slice(0, 8)}`;
    const subject: DemoSubject = {
      id: subjectId,
      name,
      subject_type: subjectType,
      session_count: 1,
      last_studied: new Date().toISOString(),
      linked_session_id: sessionId,
    };
    const newSession: DemoSession = {
      id: sessionId,
      subject_id: subjectId,
      subject_name: name,
      mode: "fast",
      share_token: null,
      duration: 0,
      xp_earned: 0,
      created_at: new Date().toISOString(),
    };
    saveState({
      ...state,
      subjects: [subject, ...state.subjects],
      sessions: [newSession, ...state.sessions],
    });
    return subject;
  },

  deleteSubject(id: string) {
    saveState({
      ...state,
      subjects: state.subjects.filter((s) => s.id !== id),
    });
  },

  createSession(opts?: { subjectId?: string | null; subjectName?: string | null; mode?: "fast" | "deep"; withDefaultPdf?: boolean }): DemoSession {
    const id = `sess-${crypto.randomUUID().slice(0, 8)}`;
    const session: DemoSession = {
      id,
      subject_id: opts?.subjectId ?? "subj-physics",
      subject_name: opts?.subjectName ?? "Quantum Mechanics",
      mode: opts?.mode ?? "fast",
      share_token: null,
      duration: 0,
      xp_earned: 0,
      created_at: new Date().toISOString(),
    };
    const key = todayKey();
    let nextUploads = state.uploads;
    if (opts?.withDefaultPdf !== false) {
      const demoDoc = DEMO_DOCS[0];
      nextUploads = [
        ...state.uploads,
        {
          id: `up-${crypto.randomUUID().slice(0, 8)}`,
          session_id: id,
          file_name: demoDoc.name,
          file_type: "pdf",
          file_url: demoDoc.url,
          extracted_text: demoDoc.extractedText,
        },
      ];
    }
    saveState({
      ...state,
      sessions: [session, ...state.sessions],
      uploads: nextUploads,
      profile: {
        ...state.profile,
        totalSessions: state.profile.totalSessions + 1,
        todaySessions: state.profile.todaySessions + 1,
      },
      heatmapCounts: {
        ...state.heatmapCounts,
        [key]: Math.min(4, (state.heatmapCounts[key] || 0) + 1),
      },
    });
    return session;
  },

  ensureShareToken(sessionId: string): string {
    const existing = state.sessions.find((s) => s.id === sessionId);
    if (existing?.share_token) return existing.share_token;
    const token = crypto.randomUUID().replace(/-/g, "").slice(0, 16);
    saveState({
      ...state,
      sessions: state.sessions.map((s) => (s.id === sessionId ? { ...s, share_token: token } : s)),
    });
    return token;
  },

  forkSession(sourceSessionId: string): DemoSession | null {
    const src = state.sessions.find((s) => s.id === sourceSessionId);
    if (!src) return null;
    const newId = `sess-${crypto.randomUUID().slice(0, 8)}`;
    const forked: DemoSession = {
      ...src,
      id: newId,
      is_shared_preview: false,
      shared_owner_name: undefined,
      share_token: null,
      created_at: new Date().toISOString(),
    };
    const srcUploads = state.uploads.filter((u) => u.session_id === sourceSessionId);
    const clonedUploads: DemoUpload[] = srcUploads.map((u) => ({
      ...u,
      id: `up-${crypto.randomUUID().slice(0, 8)}`,
      session_id: newId,
    }));
    saveState({
      ...state,
      sessions: [forked, ...state.sessions],
      uploads: [...state.uploads, ...clonedUploads],
    });
    return forked;
  },

  addUpload(upload: Omit<DemoUpload, "id">): DemoUpload {
    const created: DemoUpload = {
      ...upload,
      id: `up-${crypto.randomUUID().slice(0, 8)}`,
    };
    saveState({
      ...state,
      uploads: [...state.uploads, created],
    });
    return created;
  },

  removeUpload(uploadId: string) {
    saveState({
      ...state,
      uploads: state.uploads.filter((u) => u.id !== uploadId),
    });
  },

  saveChat(opts: { chatId: string | null; sessionId: string; messages: DemoChatMessage[] }): string {
    const firstUser = opts.messages.find((m) => m.role === "user");
    const lastAi = [...opts.messages].reverse().find((m) => m.role === "assistant" && m.id !== "welcome");
    const title = (firstUser?.content || "Study chat").slice(0, 60);
    const preview = (lastAi?.content || "").replace(/[#*`>]/g, "").slice(0, 100);
    const now = new Date().toISOString();

    if (opts.chatId && state.chats.some((c) => c.id === opts.chatId)) {
      saveState({
        ...state,
        chats: state.chats.map((c) =>
          c.id === opts.chatId ? { ...c, title, preview, messages: opts.messages, updated_at: now } : c
        ),
      });
      return opts.chatId;
    }

    const id = `chat-${crypto.randomUUID().slice(0, 8)}`;
    const nextChat: DemoPreviousChat = {
      id,
      session_id: opts.sessionId,
      title,
      preview,
      updated_at: now,
      messages: opts.messages,
    };
    saveState({
      ...state,
      chats: [nextChat, ...state.chats],
    });
    return id;
  },

  deleteChat(chatId: string) {
    saveState({
      ...state,
      chats: state.chats.filter((c) => c.id !== chatId),
    });
  },

  saveFlashcards(cards: { question: string; answer: string }[], subject = "General") {
    const now = new Date().toISOString();
    const created: DemoFlashcard[] = cards.map((c) => ({
      id: `fc-${crypto.randomUUID().slice(0, 8)}`,
      question: c.question,
      answer: c.answer,
      subject,
      created_at: now,
    }));
    saveState({
      ...state,
      flashcards: [...created, ...state.flashcards],
      profile: {
        ...state.profile,
        xp: state.profile.xp + Math.min(40, cards.length * 5),
      },
    });
  },

  sendFriendRequest(student: { user_id: string; name: string; avatar_url: string | null; xp?: number; level?: number; streak?: number; subjects?: string[] }) {
    if (state.friends.some((f) => f.user_id === student.user_id)) return false;
    const friend: DemoFriend = {
      user_id: student.user_id,
      name: student.name,
      avatar_url: student.avatar_url,
      xp: student.xp ?? 340,
      level: student.level ?? 2,
      streak: student.streak ?? 4,
      status: "accepted",
      isIncoming: false,
      subjects: student.subjects ?? ["Quantum Mechanics"],
    };
    saveState({
      ...state,
      friends: [...state.friends, friend],
    });
    return true;
  },

  addQuickFriend(name: string) {
    const trimmed = name.trim();
    if (!trimmed) return;
    if (state.friends.some((f) => f.name.toLowerCase() === trimmed.toLowerCase())) return;
    saveState({
      ...state,
      friends: [
        ...state.friends,
        {
          user_id: `friend-${crypto.randomUUID().slice(0, 8)}`,
          name: trimmed,
          avatar_url: null,
          xp: 310 + ((trimmed.length * 37) % 380),
          level: 3,
          streak: 3 + (trimmed.length % 9),
          status: "accepted",
          isIncoming: false,
          subjects: ["Quantum Mechanics"],
        },
      ],
    });
  },

  acceptFriend(userId: string) {
    saveState({
      ...state,
      friends: state.friends.map((f) =>
        f.user_id === userId ? { ...f, status: "accepted", isIncoming: false } : f
      ),
    });
  },

  declineFriend(userId: string) {
    saveState({
      ...state,
      friends: state.friends.filter((f) => f.user_id !== userId),
    });
  },
};
