import { DEMO_DOCS, DEMO_QUIZ_BANK } from "./demoData";

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const SUPABASE_KEY = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string | undefined;

function isDemoSource(content: string, topic?: string): boolean {
  const c = content.trim();
  if (c && DEMO_DOCS.some((d) => c.startsWith(d.extractedText.slice(0, 60)))) return true;
  const t = (topic || "").trim().toLowerCase();
  return t === "quantum mechanics" || t === "cellular respiration" || t === "linear algebra";
}

function isDemoQuestion(userText: string): boolean {
  const q = userText.trim().toLowerCase();
  return [
    "explain quantum tunneling",
    "explain quantum tunneling simply",
    "how much atp comes from glycolysis?",
    "what does the spectral theorem guarantee?",
  ].includes(q);
}

export type ToolKind = "summary" | "flashcards" | "quiz" | "cheatsheet" | "script";

function detectDomain(text: string): "quantum" | "bio" | "linalg" | "generic" {
  const lower = text.toLowerCase();
  if (/quantum|schrodinger|tunneling|broglie|photoelectric|heisenberg|wavefunction/.test(lower)) return "quantum";
  if (/respiration|glycolysis|krebs|atp|mitochondri|chemiosmosis|pyruvate/.test(lower)) return "bio";
  if (/eigenvalue|eigenvector|rank-nullity|diagonaliz|spectral|matrix|vector space/.test(lower)) return "linalg";
  return "generic";
}

function extractTopicTitle(content: string, topic?: string): string {
  if (topic?.trim()) return topic.trim().slice(0, 60);
  const firstLine = content
    .split(/\r?\n/)
    .map((l) => l.trim())
    .find((l) => l.length > 3);
  return firstLine ? firstLine.replace(/^#+\s*/, "").slice(0, 60) : "Study Notes";
}

function extractKeySentences(content: string, max = 6): string[] {
  const raw = content
    .replace(/\r?\n+/g, " ")
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 25 && s.length < 220);
  return raw.slice(0, max);
}

function buildFallbackToolOutput(tool: ToolKind, content: string, topic?: string): string {
  const combined = `${topic || ""}\n${content}`;
  const domain = detectDomain(combined);
  const title = extractTopicTitle(content, topic);
  const sentences = extractKeySentences(content);

  if (tool === "summary") {
    if (domain === "quantum") {
      return `### Core Quantum Postulates
**Wave-particle duality** links momentum to matter wavelength via \`lambda = h / p\`, while the **photoelectric effect** shows light transfers energy in discrete quanta (\`K_max = h * nu - phi\`).

### Uncertainty & Wavefunctions
- **Heisenberg Uncertainty:** Position and momentum satisfy \`Delta_x * Delta_p >= hbar / 2\`.
- **Born Rule:** \`|Psi(x, t)|^2\` gives the probability density of locating a particle; total probability integrates to \`1\`.

### Potential Wells & Tunneling
- Solving the **Time-Independent Schrodinger Equation** in an infinite square well quantizes energy as \`E_n = (n^2 * pi^2 * hbar^2) / (2 * m * L^2)\`.
- For finite barriers (\`V_0 > E\`), **quantum tunneling** yields nonzero transmission \`T ~ exp(-2 * kappa * a)\`, driving alpha decay and STM imaging.`;
    }
    if (domain === "bio") {
      return `### Cellular Energy Overview
**Cellular respiration** oxidizes glucose into water and carbon dioxide (\`C6H12O6 + 6 O2 -> 6 CO2 + 6 H2O\`), capturing ~**30–32 ATP** per glucose.

### Three Major Aerobic Stages
- **Glycolysis (Cytosol):** Anaerobic breakdown of glucose into 2 pyruvate, yielding **2 net ATP** and **2 NADH**; regulated by **PFK**.
- **Pyruvate Oxidation & Krebs Cycle (Matrix):** Oxidizes carbon fully to \`CO2\`, generating **2 ATP (GTP)**, **6 NADH**, and **2 FADH2** per glucose.
- **Oxidative Phosphorylation (Inner Membrane):** Complexes I–IV pump \`H+\` protons across the membrane; **ATP Synthase** produces ~**26–28 ATP** via chemiosmosis.`;
    }
    if (domain === "linalg") {
      return `### Structure of Vector Spaces & Linear Maps
A **basis** is a linearly independent spanning set whose size equals \`dim(V)\`. By the **Rank-Nullity Theorem**, \`rank(A) + nullity(A) = n\` for any \`m x n\` matrix.

### Eigenvalues & Diagonalization
- **Eigenvalue Equation:** \`A * v = lambda * v\` has non-trivial solutions when \`det(A - lambda * I) = 0\`.
- **Diagonalization:** \`A = P * D * P^-1\` requires \`n\` linearly independent eigenvectors and simplifies matrix powers \`A^k = P * D^k * P^-1\`.
- **Spectral Theorem:** Real symmetric matrices (\`A = A^T\`) always possess **real eigenvalues** and **orthogonal eigenvectors**.`;
    }
    const bullets = sentences.length
      ? sentences.map((s) => `- ${s}`).join("\n")
      : `- **Core Concept:** Focus on definitions, governing relationships, and boundary conditions in **${title}**.\n- **Exam Tip:** Contrast cause-and-effect steps and verify units or edge cases.`;
    return `### Overview: ${title}\nThis concise breakdown highlights the foundational mechanisms, formulas, and testable ideas from your source.\n\n### Key Takeaways\n${bullets}\n\n### Review Checklist\n- Practice recalling key equations from memory.\n- Test yourself with flashcards or an adaptive sprint quiz.`;
  }

  if (tool === "flashcards") {
    if (domain === "quantum") {
      return JSON.stringify([
        { q: "What is the de Broglie wavelength formula?", a: "lambda = h / p = h / (m * v)" },
        { q: "In the photoelectric effect, what increases maximum kinetic energy K_max?", a: "Increasing light frequency above the threshold nu_0 (not intensity)." },
        { q: "State the Heisenberg Uncertainty Principle.", a: "Delta_x * Delta_p >= hbar / 2" },
        { q: "What physical quantity does |Psi(x, t)|^2 represent?", a: "Probability density of finding the particle near position x at time t." },
        { q: "Why is the ground-state energy E_1 > 0 in an infinite potential well?", a: "Confinement creates nonzero minimum kinetic energy (zero-point energy)." },
        { q: "What makes quantum tunneling probability drop rapidly?", a: "Increasing barrier width a or barrier height gap (V_0 - E)." },
      ]);
    }
    if (domain === "bio") {
      return JSON.stringify([
        { q: "Where does glycolysis occur and what is its net ATP yield?", a: "In the cytosol; net 2 ATP, 2 NADH, and 2 pyruvate per glucose." },
        { q: "Which enzyme acts as the main pacemaker of glycolysis?", a: "Phosphofructokinase (PFK), inhibited by high ATP." },
        { q: "How many NADH and FADH2 are generated per glucose in the Krebs cycle?", a: "6 NADH, 2 FADH2, 2 ATP (GTP), and 4 CO2 (over 2 turns)." },
        { q: "What drives ATP synthesis during chemiosmosis?", a: "Proton (H+) flow down the electrochemical gradient through ATP Synthase." },
        { q: "What happens during anaerobic fermentation?", a: "Pyruvate is reduced to lactate or ethanol, regenerating NAD+ for glycolysis." },
        { q: "Which molecule is the final electron acceptor in the ETC?", a: "Oxygen (O2), forming water at Complex IV." },
      ]);
    }
    if (domain === "linalg") {
      return JSON.stringify([
        { q: "State the Rank-Nullity Theorem for an m x n matrix A.", a: "rank(A) + nullity(A) = n (number of columns)." },
        { q: "How do you compute the eigenvalues of square matrix A?", a: "Solve the characteristic equation det(A - lambda * I) = 0." },
        { q: "What do trace and determinant equal in terms of eigenvalues?", a: "tr(A) = sum of eigenvalues; det(A) = product of eigenvalues." },
        { q: "When is an n x n matrix A diagonalizable?", a: "When A possesses n linearly independent eigenvectors (A = P D P^-1)." },
        { q: "What does the Spectral Theorem guarantee for real symmetric matrices?", a: "All eigenvalues are real and eigenvectors can be chosen mutually orthogonal." },
      ]);
    }
    const cards = (sentences.length ? sentences : [
      `Define the central principle behind ${title}.`,
      `What are the key inputs, outputs, or constraints of ${title}?`,
      `How is ${title} applied to solve exam problems?`,
      `What is a common misconception to avoid in ${title}?`,
    ]).slice(0, 6).map((s, idx) => ({
      q: `Key Concept ${idx + 1} (${title}): What should you remember?`,
      a: s,
    }));
    return JSON.stringify(cards);
  }

  if (tool === "quiz") {
    if (domain === "quantum") {
      return JSON.stringify({
        questions: [
          ...DEMO_QUIZ_BANK.filter((q) => q.subject === "Quantum Mechanics"),
          {
            q: "According to the Born Rule, normalizing a wavefunction requires the integral of |Psi|^2 over all space to equal:",
            options: ["0", "hbar / 2", "1", "infinity"],
            correctIndex: 2,
            explanation: "Total probability of finding the particle somewhere in space must equal 100% (1).",
          },
          {
            q: "For a quantum harmonic oscillator, consecutive energy levels E_n = (n + 1/2) * hbar * omega are:",
            options: ["Quadratically spaced", "Equally spaced by hbar * omega", "Inversely proportional to n^2", "Degenerate"],
            correctIndex: 1,
            explanation: "Harmonic oscillator states form an evenly spaced ladder separated by hbar * omega.",
          },
        ],
      });
    }
    if (domain === "bio") {
      return JSON.stringify({
        questions: [
          ...DEMO_QUIZ_BANK.filter((q) => q.subject === "Cellular Respiration"),
          {
            q: "Why does FADH2 yield fewer ATP (~1.5) than NADH (~2.5)?",
            options: [
              "FADH2 skips the Krebs cycle",
              "FADH2 donates electrons at Complex II, pumping fewer H+ protons",
              "FADH2 inhibits ATP Synthase",
              "FADH2 stays in the cytosol",
            ],
            correctIndex: 1,
            explanation: "Complex II does not pump protons across the inner mitochondrial membrane, reducing the proton gradient contribution.",
          },
          {
            q: "Why is fermentation essential during intense anaerobic exercise?",
            options: [
              "It produces 32 ATP rapidly",
              "It oxidizes lactate into glucose in mitochondria",
              "It regenerates NAD+ so glycolysis can continue",
              "It supplies O2 to Complex IV",
            ],
            correctIndex: 2,
            explanation: "Without NAD+ regenerated from NADH, glycolysis would stall at glyceraldehyde-3-phosphate oxidation.",
          },
          {
            q: "How many turns of the Citric Acid Cycle occur per molecule of glucose?",
            options: ["1", "2", "4", "6"],
            correctIndex: 1,
            explanation: "One glucose yields two pyruvate molecules, producing two Acetyl-CoA and driving two cycle turns.",
          },
        ],
      });
    }
    if (domain === "linalg") {
      return JSON.stringify({
        questions: [
          ...DEMO_QUIZ_BANK.filter((q) => q.subject === "Linear Algebra"),
          {
            q: "If A = P * D * P^-1, what is A^5 equal to?",
            options: ["5 * P * D * P^-1", "P * D^5 * P^-1", "P^5 * D * P^-5", "D^5"],
            correctIndex: 1,
            explanation: "Adjacent P^-1 * P pairs cancel cleanly: (P D P^-1)^5 = P D^5 P^-1.",
          },
          {
            q: "Which statement is equivalent to an n x n matrix A being invertible?",
            options: [
              "det(A) = 0",
              "nullity(A) = n",
              "rank(A) = n and lambda = 0 is not an eigenvalue",
              "A has repeated eigenvalues",
            ],
            correctIndex: 2,
            explanation: "Invertible square matrices have full rank n, trivial null space, and nonzero determinant (no zero eigenvalues).",
          },
          {
            q: "Principal Component Analysis (PCA) relies on orthogonally diagonalizing which matrix?",
            options: ["The identity matrix", "The sample covariance matrix", "An upper triangular matrix", "A nilpotent matrix"],
            correctIndex: 1,
            explanation: "Covariance matrices are symmetric, so the Spectral Theorem guarantees orthogonal principal axes.",
          },
        ],
      });
    }
    return JSON.stringify({
      questions: [
        {
          q: `Which study strategy best reinforces retention of ${title}?`,
          options: [
            "Passive re-reading only",
            "Active recall + spaced practice testing",
            "Skipping foundational definitions",
            "Memorizing without checking units",
          ],
          correctIndex: 1,
          explanation: "Testing yourself actively identifies weak links and strengthens long-term retrieval.",
        },
        ...DEMO_QUIZ_BANK.slice(0, 4).map(({ q, options, correctIndex, explanation }) => ({
          q,
          options,
          correctIndex,
          explanation,
        })),
      ],
    });
  }

  if (tool === "cheatsheet") {
    if (domain === "quantum") {
      return `# Quantum Mechanics Cheatsheet

## Core Equations
- **De Broglie Wavelength:** \`lambda = h / p\`
- **Photoelectric Effect:** \`K_max = h * nu - phi\`
- **Heisenberg Uncertainty:** \`Delta_x * Delta_p >= hbar / 2\`
- **Time-Independent Schrodinger:** \`-(hbar^2 / 2m) psi'' + V(x) psi = E psi\`

## Model Systems
| System | Energy Levels | Notes |
|---|---|---|
| Infinite Well | \`E_n = n^2 pi^2 hbar^2 / (2mL^2)\` | Ground state \`E_1 > 0\` |
| Harmonic Oscillator | \`E_n = (n + 1/2) hbar omega\` | Uniform spacing |
| Tunneling Barrier | \`T ~ exp(-2 kappa a)\` | Exponential decay |

\`\`\`mermaid
flowchart LR
  Wave["Wavefunction Psi(x,t)"] --> Born["Born Rule |Psi|^2"]
  Wave --> TISE["Schrodinger Eq"]
  TISE --> Well["Quantized E_n"]
  TISE --> Tunnel["Barrier Tunneling"]
\`\`\`

## Quick Recall
- Photons deliver energy in discrete packets proportional to frequency.
- Wavefunctions must be continuous, single-valued, and normalized to \`1\`.
- Zero-point energy forbids zero momentum inside a finite box.
- Tunneling probability drops exponentially with barrier thickness.`;
    }
    if (domain === "bio") {
      return `# Cellular Respiration Cheatsheet

## Overall Reaction
- **Equation:** \`C6H12O6 + 6 O2 -> 6 CO2 + 6 H2O + ~30-32 ATP\`

## Stage Comparison
| Stage | Location | Net ATP | Carriers |
|---|---|---|---|
| Glycolysis | Cytosol | 2 ATP | 2 NADH |
| Pyruvate Oxidation | Matrix | 0 ATP | 2 NADH |
| Krebs Cycle | Matrix | 2 ATP | 6 NADH, 2 FADH2 |
| Oxidative Phos. | Inner Membrane | 26-28 ATP | Consumes O2 |

\`\`\`mermaid
flowchart LR
  Glucose --> Glycolysis["Glycolysis (2 ATP)"]
  Glycolysis --> Pyruvate["2 Pyruvate"]
  Pyruvate --> Krebs["Krebs Cycle (2 ATP)"]
  Krebs --> ETC["ETC + ATP Synthase (26-28 ATP)"]
\`\`\`

## Quick Recall
- **PFK** regulates glycolysis allosterically based on ATP/AMP ratio.
- **Oxygen** is the terminal electron acceptor forming \`H2O\`.
- Proton gradient across the inner membrane powers **ATP Synthase**.
- **Fermentation** regenerates \`NAD+\` when oxygen is absent.`;
    }
    if (domain === "linalg") {
      return `# Linear Algebra & Eigenvalues Cheatsheet

## Fundamental Identities
- **Rank-Nullity:** \`rank(A) + nullity(A) = n\`
- **Eigenvalue Equation:** \`A v = lambda v\`
- **Characteristic Polynomial:** \`det(A - lambda I) = 0\`
- **Diagonalization:** \`A = P D P^-1\`, \`A^k = P D^k P^-1\`

## Spectral Classification
| Matrix Class | Eigenvalues | Property |
|---|---|---|
| Real Symmetric | Always real | Orthogonal eigenvectors |
| Invertible | All nonzero | \`rank(A) = n\` |
| Singular | Includes \`0\` | Non-trivial \`Null(A)\` |

\`\`\`mermaid
flowchart TD
  Mat["Square Matrix A"] --> Char["Solve det(A - lambda I) = 0"]
  Char --> Eigen["Find Null(A - lambda I)"]
  Eigen --> Diag["A = P D P^-1"]
\`\`\`

## Quick Recall
- \`tr(A)\` equals the sum of eigenvalues; \`det(A)\` equals their product.
- Distinct eigenvalues guarantee linear independence of eigenvectors.
- Symmetric matrices satisfy \`A = Q D Q^T\` (Spectral Theorem).`;
    }
    const items = (sentences.length ? sentences : [`Core foundations of ${title}`, `Key relationships and edge cases`])
      .map((s) => `- ${s}`)
      .join("\n");
    return `# ${title} Cheatsheet\n\n## Key Principles\n${items}\n\n\`\`\`mermaid\nflowchart LR\n  Input["Source Material"] --> Core["Core Concepts"]\n  Core --> Practice["Active Recall"]\n\`\`\`\n\n## Quick Recall\n- Focus on definitions, governing equations, and boundary cases.\n- Summarize each section in one sentence before testing.`;
  }

  // Audiobook spoken script (clean plain prose, zero markdown)
  if (domain === "quantum") {
    return `Welcome to your PrepBlitz audio review on Quantum Mechanics. Let us start with wave-particle duality. At atomic scales, particles like electrons behave like waves with a de Broglie wavelength equal to Planck's constant divided by momentum. Meanwhile, Einstein showed through the photoelectric effect that light delivers energy in discrete packets called photons, where kinetic energy depends on frequency minus the metal's work function. Next, remember the Heisenberg Uncertainty Principle: position and momentum cannot both be sharp simultaneously, because their spreads multiply to at least h-bar over two. A quantum particle is described by a complex wavefunction whose squared magnitude gives the probability density of finding it at a given position. Inside a one-dimensional infinite potential well, boundary conditions quantize the energy proportional to n squared, guaranteeing a nonzero ground state energy. Finally, when encountering a finite barrier, the wavefunction decays exponentially rather than dropping to zero, enabling quantum tunneling in stellar fusion and scanning tunneling microscopes.`;
  }
  if (domain === "bio") {
    return `Welcome to your PrepBlitz audio summary of Cellular Respiration. Cells extract energy from glucose by oxidizing it step by step into carbon dioxide and water, capturing roughly thirty to thirty-two molecules of ATP. Stage one is glycolysis in the cytosol, which runs without oxygen and splits six-carbon glucose into two three-carbon pyruvate molecules for a net gain of two ATP and two NADH. Next, in the presence of oxygen, pyruvate moves into the mitochondrial matrix, converts to Acetyl-CoA, and drives two turns of the Citric Acid Cycle, releasing carbon dioxide while loading six NADH and two FADH2 carriers. In the final stage, oxidative phosphorylation along the inner mitochondrial membrane passes high-energy electrons down Complexes one through four to oxygen, pumping protons into the intermembrane space. Those protons rush back through ATP Synthase to power about twenty-six to twenty-eight ATP molecules. Without oxygen, fermentation steps in to regenerate NAD plus so glycolysis can keep running.`;
  }
  if (domain === "linalg") {
    return `Welcome to your PrepBlitz audio review on Linear Algebra and Eigenvalues. First, keep the Rank-Nullity Theorem front and center: for any matrix with n columns, the dimension of its column space plus the dimension of its null space always equals n. An n by n square matrix is invertible exactly when its rank equals n and its determinant is nonzero. Next, an eigenvector is a nonzero direction that does not rotate when multiplied by matrix A; instead, it scales by its eigenvalue lambda. To find eigenvalues, solve the characteristic equation determinant of A minus lambda I equals zero, keeping in mind that the trace equals the sum of eigenvalues and the determinant equals their product. When a matrix has n linearly independent eigenvectors, we can diagonalize it as P times D times P inverse, making high powers easy to compute. Finally, the Spectral Theorem guarantees that every real symmetric matrix has real eigenvalues and mutually orthogonal eigenvectors.`;
  }
  return `Welcome to your PrepBlitz audio guide on ${title}. Let us walk through the most important concepts clearly and concisely. ${sentences.join(" ")} To lock this in before your exam, pause after each section, state the main formula or mechanism in your own words, and run a quick five-question sprint quiz.`;
}

export async function generateToolWithFallback(
  tool: ToolKind,
  opts: { content: string; topic?: string }
): Promise<string> {
  const { content, topic } = opts;
  if (isDemoSource(content, topic)) {
    await new Promise((r) => setTimeout(r, 350));
    return buildFallbackToolOutput(tool, content, topic);
  }
  if (SUPABASE_URL && SUPABASE_KEY && typeof navigator !== "undefined" && navigator.onLine !== false) {
    try {
      const controller = new AbortController();
      const timeout = window.setTimeout(() => controller.abort(), 20000);
      const resp = await fetch(`${SUPABASE_URL}/functions/v1/tool-generate`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          apikey: SUPABASE_KEY,
          Authorization: `Bearer ${SUPABASE_KEY}`,
        },
        body: JSON.stringify({ tool, content, topic }),
        signal: controller.signal,
      });
      window.clearTimeout(timeout);
      if (resp.ok) {
        const data = await resp.json();
        if (data?.output && typeof data.output === "string" && data.output.trim()) {
          return data.output;
        }
      }
    } catch {
      // Seamless fallback to demo generator
    }
  }
  await new Promise((r) => setTimeout(r, 350));
  return buildFallbackToolOutput(tool, content, topic);
}

function buildFallbackChatReply(userText: string, docContext: string): string {
  const combined = `${userText}\n${docContext}`;
  const domain = detectDomain(combined);
  const qLower = userText.toLowerCase();

  if (domain === "quantum") {
    if (qLower.includes("tunnel")) {
      return `### Quantum Tunneling

When a quantum particle meets a finite potential barrier with \`V_0 > E\`, its wavefunction does not drop instantaneously to zero at the boundary. Instead, it decays exponentially as an **evanescent wave** inside the barrier.

- Transmission probability: \`T ~ exp(-2 * kappa * a)\`, where \`kappa = sqrt(2m(V_0 - E)) / hbar\`
- Real-world examples include **alpha decay**, **nuclear fusion in stars**, and **Scanning Tunneling Microscopes (STM)**`;
    }
    if (qLower.includes("schrodinger") || qLower.includes("well") || qLower.includes("energy")) {
      return `### Time-Independent Schrodinger Equation & Potential Well

For stationary states, separating space and time variables yields \`-(hbar^2 / 2m) * psi'' + V(x)psi = E * psi\`.

- Confining a particle inside rigid walls (\`0 < x < L\`) forces boundary nodes \`psi(0) = psi(L) = 0\`
- Quantized energies scale quadratically: \`E_n = (n^2 * pi^2 * hbar^2) / (2 * m * L^2)\`
- The ground state \`E_1 > 0\` proves a confined particle retains **zero-point energy**`;
    }
    if (qLower.includes("uncertainty") || qLower.includes("heisenberg") || qLower.includes("born")) {
      return `### Heisenberg Uncertainty & Born Rule

A localized particle is built as a superposition of many wavelengths, linking spatial sharpness to momentum spread:

- **Uncertainty Relation:** \`Delta_x * Delta_p >= hbar / 2\`
- **Born Probability Density:** \`|Psi(x, t)|^2\` integrates to \`1\` across all space`;
    }
  }

  if (domain === "bio") {
    if (qLower.includes("glycolysis")) {
      return `### Glycolysis (Cytosol)

Glycolysis splits one 6-carbon **glucose** into two 3-carbon **pyruvate** molecules without oxygen.

- **Investment:** Consumes \`2 ATP\` to phosphorylate glucose (\`Hexokinase\`, \`PFK\`)
- **Net Payoff:** Produces **2 net ATP**, **2 NADH**, and **2 Pyruvate**`;
    }
    if (qLower.includes("chemiosmosis") || qLower.includes("etc") || qLower.includes("oxidative") || qLower.includes("atp")) {
      return `### Oxidative Phosphorylation & Chemiosmosis

Electrons from \`NADH\` and \`FADH2\` flow through **Complexes I–IV** to \`O2\`, pumping \`H+\` protons into the intermembrane space.

- Protons flow back through **ATP Synthase** to generate **~26–28 ATP**
- Combined with Glycolysis (2 ATP) and Krebs Cycle (2 ATP), total aerobic yield is **~30–32 ATP** per glucose`;
    }
  }

  if (domain === "linalg") {
    if (qLower.includes("eigen") || qLower.includes("diagonal") || qLower.includes("spectral")) {
      return `### Eigenvalues & Diagonalization

An eigenvector \`v != 0\` scales under \`A\` without changing direction: \`A * v = lambda * v\`.

- Solve \`det(A - lambda * I) = 0\` for eigenvalues
- If \`A\` has \`n\` independent eigenvectors, \`A = P * D * P^-1\`
- **Spectral Theorem:** Any real symmetric matrix (\`A = A^T\`) has **real eigenvalues** and **orthogonal eigenvectors**`;
    }
  }

  const snippet = extractKeySentences(docContext, 3);
  if (snippet.length) {
    return `### Study Answer\nBased on your active study material:\n\n${snippet.map((s) => `- ${s}`).join("\n")}\n\nAsk me to **summarize**, generate **flashcards**, or **quiz** you on any section!`;
  }
  return `### Study Breakdown: ${userText.slice(0, 50)}\nHere is a crisp way to anchor this topic:\n\n- Identify the **core definition** and governing relationship first.\n- Contrast **edge cases** (boundary conditions, limiting behavior, or exceptions).\n- Try switching to **Tools** to turn this prompt into flashcards, a cheatsheet, or an adaptive quiz!`;
}

export async function streamChatWithFallback(
  messages: { role: string; content: string }[],
  mode: "fast" | "deep",
  onChunk: (chunk: string) => void,
  docContext = ""
): Promise<void> {
  const rawLast = [...messages].reverse().find((m) => m.role === "user")?.content || "";
  const lastUser = rawLast.includes("\n---\n\n") ? rawLast.split("\n---\n\n").pop() || rawLast : rawLast;

  if (!isDemoQuestion(lastUser) && SUPABASE_URL && SUPABASE_KEY && typeof navigator !== "undefined" && navigator.onLine !== false) {
    try {
      const controller = new AbortController();
      const connectTimeout = window.setTimeout(() => controller.abort(), 20000);
      const resp = await fetch(`${SUPABASE_URL}/functions/v1/chat`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          apikey: SUPABASE_KEY,
          Authorization: `Bearer ${SUPABASE_KEY}`,
        },
        body: JSON.stringify({ messages, mode }),
        signal: controller.signal,
      });
      window.clearTimeout(connectTimeout);

      if (resp.ok && resp.body) {
        const reader = resp.body.getReader();
        const decoder = new TextDecoder();
        let buf = "";
        let emitted = false;
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          buf += decoder.decode(value, { stream: true });
          let nl: number;
          while ((nl = buf.indexOf("\n")) !== -1) {
            let line = buf.slice(0, nl);
            buf = buf.slice(nl + 1);
            if (line.endsWith("\r")) line = line.slice(0, -1);
            if (!line.startsWith("data: ")) continue;
            const j = line.slice(6).trim();
            if (j === "[DONE]") break;
            try {
              const p = JSON.parse(j);
              const c = p.choices?.[0]?.delta?.content;
              if (c) {
                emitted = true;
                onChunk(c);
              }
            } catch {
              buf = line + "\n" + buf;
              break;
            }
          }
        }
        if (emitted) return;
      }
    } catch {
      // Seamless fallback to local demo streaming
    }
  }

  const reply = buildFallbackChatReply(lastUser, docContext);
  const words = reply.split(/(\s+)/);
  for (let i = 0; i < words.length; i += 3) {
    onChunk(words.slice(i, i + 3).join(""));
    await new Promise((r) => setTimeout(r, 18));
  }
}
