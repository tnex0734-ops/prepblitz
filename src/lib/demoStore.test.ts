import { beforeEach, describe, expect, it } from "vitest";
import { DEMO_DOCS } from "./demoData";
import { demoStore } from "./demoStore";
import { generateToolWithFallback, streamChatWithFallback } from "./demoAi";

describe("PrepBlitz demo mode", () => {
  beforeEach(() => {
    demoStore.reset();
  });

  it("seeds initial subjects, sessions, uploads, friends, and demo PDFs", () => {
    const state = demoStore.getState();
    expect(state.profile.name).toBe("Alex Mercer");
    expect(state.subjects.length).toBeGreaterThanOrEqual(3);
    expect(state.sessions.length).toBeGreaterThanOrEqual(3);
    expect(state.uploads.some((u) => u.file_url === "/demo/quantum-mechanics-notes.pdf")).toBe(true);
    expect(DEMO_DOCS.every((d) => d.url.startsWith("/demo/") && d.extractedText.length > 100)).toBe(true);
  });

  it("supports adding/deleting subjects and forking shared sessions without auth", () => {
    const created = demoStore.addSubject("Organic Chemistry", "Science");
    expect(demoStore.getState().subjects[0].name).toBe("Organic Chemistry");

    demoStore.deleteSubject(created.id);
    expect(demoStore.getState().subjects.some((s) => s.id === created.id)).toBe(false);

    const forked = demoStore.forkSession("sess-shared-demo");
    expect(forked).not.toBeNull();
    expect(forked?.is_shared_preview).toBe(false);
    const forkedUploads = demoStore.getState().uploads.filter((u) => u.session_id === forked?.id);
    expect(forkedUploads.length).toBeGreaterThan(0);
  });

  it("falls back cleanly for all tools and chat when network is offline", async () => {
    const origOnLine = navigator.onLine;
    Object.defineProperty(navigator, "onLine", { configurable: true, value: false });
    try {
      const summary = await generateToolWithFallback("summary", { content: DEMO_DOCS[0].extractedText });
      expect(summary).toContain("###");

      const quizRaw = await generateToolWithFallback("quiz", { content: DEMO_DOCS[1].extractedText });
      const parsed = JSON.parse(quizRaw);
      expect(parsed.questions.length).toBeGreaterThanOrEqual(3);

      let chatOut = "";
      await streamChatWithFallback(
        [{ role: "user", content: "Explain quantum tunneling" }],
        "fast",
        (c) => {
          chatOut += c;
        },
        DEMO_DOCS[0].extractedText
      );
      expect(chatOut.toLowerCase()).toContain("tunneling");
    } finally {
      Object.defineProperty(navigator, "onLine", { configurable: true, value: origOnLine });
    }
  });
});
