export interface DemoDocMeta {
  id: string;
  name: string;
  shortLabel: string;
  subjectId: string;
  subjectName: string;
  url: string;
  pages: number;
  extractedText: string;
}

export interface DemoSubject {
  id: string;
  name: string;
  subject_type: string | null;
  session_count: number;
  last_studied: string | null;
  linked_session_id: string;
}

export interface DemoUpload {
  id: string;
  session_id: string;
  file_name: string;
  file_type: "pdf" | "docx" | "image" | "text";
  file_url: string;
  extracted_text?: string;
}

export interface DemoChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
}

export interface DemoPreviousChat {
  id: string;
  session_id: string;
  title: string;
  preview: string;
  updated_at: string;
  messages: DemoChatMessage[];
}

export interface DemoSession {
  id: string;
  subject_id: string | null;
  subject_name: string | null;
  mode: "fast" | "deep";
  share_token: string | null;
  is_shared_preview?: boolean;
  shared_owner_name?: string;
  duration: number;
  xp_earned: number;
  created_at: string;
}

export interface DemoFriend {
  user_id: string;
  name: string;
  avatar_url: string | null;
  xp: number;
  level: number;
  streak: number;
  status: "accepted" | "pending";
  isIncoming: boolean;
  subjects: string[];
}

export interface DemoFlashcard {
  id: string;
  question: string;
  answer: string;
  subject: string;
  created_at: string;
}

export interface DemoQuizItem {
  id: string;
  subject: string;
  q: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export const DEMO_DOCS: DemoDocMeta[] = [
  {
    id: "doc-quantum",
    name: "quantum-mechanics-notes.pdf",
    shortLabel: "Quantum Mechanics.pdf",
    subjectId: "subj-physics",
    subjectName: "Quantum Mechanics",
    url: "/demo/quantum-mechanics-notes.pdf",
    pages: 4,
    extractedText: `Quantum Mechanics Fundamentals
1. Wave-Particle Duality & De Broglie Hypothesis
Classical physics separates particles with localized mass from waves that diffract and interfere. Louis de Broglie proposed that any particle with momentum p possesses an associated matter wavelength lambda = h / p = h / (m * v), where h = 6.626 x 10^-34 J*s. Electron diffraction through crystalline nickel (Davisson-Germer experiment) confirmed matter waves.

2. Photoelectric Effect & Photons
Albert Einstein explained the photoelectric effect by treating electromagnetic radiation as discrete quanta called photons. Maximum kinetic energy K_max = h * nu - phi, where phi is the work function and threshold frequency nu_0 = phi / h. Increasing light intensity increases electron count (current), not maximum kinetic energy.

3. Heisenberg Uncertainty Principle
Position x and momentum p cannot simultaneously take arbitrarily sharp values: Delta_x * Delta_p >= hbar / 2. This limit is fundamental to quantum states. Energy-time uncertainty: Delta_E * Delta_t >= hbar / 2 governs unstable state linewidths.

4. Wavefunctions & The Born Probability Rule
A quantum system is described by a complex-valued wavefunction Psi(x, t). Max Born demonstrated that |Psi(x, t)|^2 gives the probability density of finding the particle near position x at time t. Normalization requires the integral of |Psi(x, t)|^2 dx from -inf to +inf equals 1.

5. Time-Independent Schrodinger Equation & 1D Infinite Potential Well
-(hbar^2 / 2m) * (d^2 psi / dx^2) + V(x) * psi(x) = E * psi(x). Inside rigid walls of length L, boundary conditions psi(0) = psi(L) = 0 quantize energy levels: E_n = (n^2 * pi^2 * hbar^2) / (2 * m * L^2) for n = 1, 2, 3, ... Zero-point energy E_1 > 0 means a confined particle cannot be at rest.

6. Quantum Tunneling & Barrier Penetration
When a particle encounters a finite potential barrier V_0 > E, quantum mechanics allows an exponentially decaying evanescent wave inside the barrier, yielding nonzero transmission probability T ~ exp(-2 * kappa * a). Tunneling drives alpha decay, stellar fusion, and Scanning Tunneling Microscopes (STM).`,
  },
  {
    id: "doc-bio",
    name: "cellular-respiration-biology.pdf",
    shortLabel: "Cellular Respiration.pdf",
    subjectId: "subj-bio",
    subjectName: "Cellular Respiration",
    url: "/demo/cellular-respiration-biology.pdf",
    pages: 3,
    extractedText: `Cellular Respiration & ATP Synthesis
1. Overview & Redox Chemistry
Cellular respiration oxidizes organic fuels such as glucose to synthesize ATP: C6H12O6 + 6 O2 -> 6 CO2 + 6 H2O + ~30-32 ATP. Glucose is oxidized while oxygen is reduced to water. Electron carriers NAD+ and FAD shuttle high-energy electrons as NADH and FADH2.

2. Stage One: Glycolysis (Cytoplasm)
Glycolysis splits one 6-carbon glucose molecule into two 3-carbon pyruvate molecules in the cytosol without requiring oxygen. Net yield per glucose: 2 Pyruvate + 2 NADH + 2 ATP. Hexokinase traps glucose inside the cell; Phosphofructokinase (PFK) is the key allosteric pacemaker enzyme inhibited by high ATP.

3. Pyruvate Oxidation & Citric Acid (Krebs) Cycle
In the mitochondrial matrix, pyruvate converts to Acetyl-CoA (releasing CO2 and NADH). Acetyl-CoA (2C) condenses with oxaloacetate (4C) to form citrate (6C). Per glucose (2 turns), the Krebs cycle generates 2 ATP (GTP), 6 NADH, 2 FADH2, and 4 CO2.

4. Anaerobic Fermentation
When oxygen is scarce, fermentation reduces pyruvate to lactate (muscle) or ethanol + CO2 (yeast), regenerating NAD+ so glycolysis continues yielding 2 ATP per glucose.

5. Oxidative Phosphorylation & Chemiosmosis
Complexes I-IV on the inner mitochondrial membrane transfer electrons from NADH and FADH2 to O2, pumping H+ ions into the intermembrane space. H+ flows down the electrochemical gradient through ATP Synthase to synthesize ~26-28 ATP. NADH yields ~2.5 ATP; FADH2 enters at Complex II and yields ~1.5 ATP. Cyanide blocks Complex IV.`,
  },
  {
    id: "doc-linalg",
    name: "linear-algebra-eigenvalues.pdf",
    shortLabel: "Linear Algebra.pdf",
    subjectId: "subj-math",
    subjectName: "Linear Algebra",
    url: "/demo/linear-algebra-eigenvalues.pdf",
    pages: 3,
    extractedText: `Linear Algebra & Eigenvalue Theory
1. Vector Spaces, Span, and Linear Independence
A basis of a vector space V is a linearly independent set of vectors that spans V. Every vector in V has a unique linear combination of basis vectors. Dimension dim(V) equals the number of vectors in any basis. Pivot columns of matrix A form a basis for Col(A).

2. Rank-Nullity Theorem
For an m x n matrix A, rank(A) + nullity(A) = n (number of columns), where rank is dim(Col(A)) and nullity is dim(Null(A)). An n x n matrix A is invertible if and only if rank(A) = n, nullity(A) = 0, and det(A) != 0.

3. Eigenvalues, Eigenvectors & Characteristic Polynomial
An eigenvector v != 0 satisfies A * v = lambda * v, or (A - lambda * I) * v = 0. Non-trivial solutions exist when det(A - lambda * I) = 0 (characteristic polynomial). Trace tr(A) equals the sum of eigenvalues and det(A) equals the product of eigenvalues.

4. Diagonalization & The Spectral Theorem
Matrix A is diagonalizable if it has n linearly independent eigenvectors: A = P * D * P^-1, making powers A^k = P * D^k * P^-1 fast to compute. By the Spectral Theorem, every real symmetric matrix (A = A^T) has real eigenvalues and orthogonal eigenvectors, forming the foundation of Principal Component Analysis (PCA).`,
  },
];

const hoursAgo = (h: number) => new Date(Date.now() - h * 3600 * 1000).toISOString();
const daysAgo = (d: number) => new Date(Date.now() - d * 24 * 3600 * 1000).toISOString();

export const INITIAL_SUBJECTS: DemoSubject[] = [
  {
    id: "subj-physics",
    name: "Quantum Mechanics",
    subject_type: "Science",
    session_count: 7,
    last_studied: hoursAgo(2),
    linked_session_id: "sess-quantum",
  },
  {
    id: "subj-bio",
    name: "Cellular Respiration",
    subject_type: "Science",
    session_count: 5,
    last_studied: daysAgo(1),
    linked_session_id: "sess-bio",
  },
  {
    id: "subj-math",
    name: "Linear Algebra",
    subject_type: "Math",
    session_count: 4,
    last_studied: daysAgo(3),
    linked_session_id: "sess-linalg",
  },
  {
    id: "subj-exam",
    name: "AP Calculus & Mechanics",
    subject_type: "Exam",
    session_count: 2,
    last_studied: daysAgo(5),
    linked_session_id: "sess-quantum",
  },
];

export const INITIAL_SESSIONS: DemoSession[] = [
  {
    id: "sess-quantum",
    subject_id: "subj-physics",
    subject_name: "Quantum Mechanics",
    mode: "deep",
    share_token: "qm-demo-share",
    duration: 1680,
    xp_earned: 140,
    created_at: hoursAgo(2),
  },
  {
    id: "sess-bio",
    subject_id: "subj-bio",
    subject_name: "Cellular Respiration",
    mode: "fast",
    share_token: "bio-demo-share",
    duration: 1140,
    xp_earned: 95,
    created_at: daysAgo(1),
  },
  {
    id: "sess-linalg",
    subject_id: "subj-math",
    subject_name: "Linear Algebra",
    mode: "deep",
    share_token: "la-demo-share",
    duration: 1320,
    xp_earned: 110,
    created_at: daysAgo(3),
  },
  {
    id: "sess-shared-demo",
    subject_id: null,
    subject_name: "Quantum Mechanics (Maya's Notes)",
    mode: "deep",
    share_token: "demo-share",
    is_shared_preview: true,
    shared_owner_name: "Maya Lin",
    duration: 900,
    xp_earned: 0,
    created_at: hoursAgo(6),
  },
];

export const INITIAL_UPLOADS: DemoUpload[] = [
  {
    id: "up-quantum",
    session_id: "sess-quantum",
    file_name: DEMO_DOCS[0].name,
    file_type: "pdf",
    file_url: DEMO_DOCS[0].url,
    extracted_text: DEMO_DOCS[0].extractedText,
  },
  {
    id: "up-bio",
    session_id: "sess-bio",
    file_name: DEMO_DOCS[1].name,
    file_type: "pdf",
    file_url: DEMO_DOCS[1].url,
    extracted_text: DEMO_DOCS[1].extractedText,
  },
  {
    id: "up-linalg",
    session_id: "sess-linalg",
    file_name: DEMO_DOCS[2].name,
    file_type: "pdf",
    file_url: DEMO_DOCS[2].url,
    extracted_text: DEMO_DOCS[2].extractedText,
  },
  {
    id: "up-shared",
    session_id: "sess-shared-demo",
    file_name: DEMO_DOCS[0].name,
    file_type: "pdf",
    file_url: DEMO_DOCS[0].url,
    extracted_text: DEMO_DOCS[0].extractedText,
  },
];

export const INITIAL_CHATS: DemoPreviousChat[] = [
  {
    id: "chat-quantum",
    session_id: "sess-quantum",
    title: "Quantum tunneling & Schrodinger well",
    preview: "Tunneling happens when an evanescent wavefunction penetrates a finite barrier...",
    updated_at: hoursAgo(2),
    messages: [
      {
        id: "m-q1",
        role: "user",
        content: "Explain quantum tunneling and how it differs from the infinite square well.",
      },
      {
        id: "m-q2",
        role: "assistant",
        content: `### Infinite Well vs. Finite Barrier

In an **infinite potential well**, the walls have infinite potential ($V = \\infty$), so the wavefunction must drop strictly to zero at the boundaries ($\\psi(0) = \\psi(L) = 0$).

### Quantum Tunneling

When a barrier has a **finite height** \`V_0 > E\`, the wavefunction does not vanish at the edge — it becomes an **evanescent wave** that decays exponentially inside the barrier:

- Transmission probability scales as \`T ~ exp(-2 * kappa * a)\`
- Thinner barriers (\`a\`) and lower barrier gaps (\`V_0 - E\`) dramatically boost tunneling
- Powers **alpha decay**, **stellar fusion**, and **Scanning Tunneling Microscopes (STM)**`,
      },
    ],
  },
  {
    id: "chat-bio",
    session_id: "sess-bio",
    title: "ATP yield across Glycolysis & ETC",
    preview: "Net 2 ATP in glycolysis, 2 ATP in Krebs, and ~26-28 ATP via chemiosmosis...",
    updated_at: daysAgo(1),
    messages: [
      {
        id: "m-b1",
        role: "user",
        content: "Summarize where most ATP is produced in cellular respiration.",
      },
      {
        id: "m-b2",
        role: "assistant",
        content: `### ATP Production Breakdown

Most cellular ATP comes from **oxidative phosphorylation** inside the inner mitochondrial membrane rather than direct substrate-level phosphorylation.

- **Glycolysis (Cytosol):** Net \`2 ATP\` and \`2 NADH\` per glucose
- **Citric Acid Cycle (Matrix):** \`2 ATP\` (GTP), \`6 NADH\`, and \`2 FADH2\`
- **Oxidative Phosphorylation:** \`~26-28 ATP\` driven by the **proton-motive force** through \`ATP Synthase\``,
      },
    ],
  },
  {
    id: "chat-linalg",
    session_id: "sess-linalg",
    title: "Spectral theorem & diagonalization",
    preview: "Real symmetric matrices always have real eigenvalues and orthogonal eigenvectors...",
    updated_at: daysAgo(3),
    messages: [
      {
        id: "m-l1",
        role: "user",
        content: "When is a matrix guaranteed to be orthogonally diagonalizable?",
      },
      {
        id: "m-l2",
        role: "assistant",
        content: `### The Spectral Theorem

A real $n \\times n$ matrix \`A\` is **orthogonally diagonalizable** (\`A = Q * D * Q^T\`) if and only if it is **symmetric** (\`A = A^T\`).

- All eigenvalues of a real symmetric matrix are guaranteed to be **real**
- Eigenvectors from distinct eigenvalues are automatically **orthogonal**
- Used directly in **Principal Component Analysis (PCA)** to diagonalize covariance matrices`,
      },
    ],
  },
];

export const INITIAL_FRIENDS: DemoFriend[] = [
  {
    user_id: "friend-maya",
    name: "Maya Lin",
    avatar_url: null,
    xp: 720,
    level: 4,
    streak: 12,
    status: "accepted",
    isIncoming: false,
    subjects: ["Quantum Mechanics", "Linear Algebra"],
  },
  {
    user_id: "friend-dev",
    name: "Dev Patel",
    avatar_url: null,
    xp: 560,
    level: 3,
    streak: 8,
    status: "accepted",
    isIncoming: false,
    subjects: ["Quantum Mechanics", "Cellular Respiration"],
  },
  {
    user_id: "friend-sofia",
    name: "Sofia Kim",
    avatar_url: null,
    xp: 410,
    level: 3,
    streak: 5,
    status: "accepted",
    isIncoming: false,
    subjects: ["Cellular Respiration"],
  },
  {
    user_id: "friend-marcus",
    name: "Marcus Vance",
    avatar_url: null,
    xp: 280,
    level: 2,
    streak: 4,
    status: "accepted",
    isIncoming: false,
    subjects: ["Linear Algebra"],
  },
  {
    user_id: "friend-elena",
    name: "Elena Rostova",
    avatar_url: null,
    xp: 515,
    level: 3,
    streak: 7,
    status: "pending",
    isIncoming: true,
    subjects: ["Quantum Mechanics"],
  },
];

export const DISCOVERABLE_STUDENTS = [
  { user_id: "disc-jordan", name: "Jordan Lee", avatar_url: null, xp: 340, level: 2, streak: 4, subjects: ["Quantum Mechanics"] },
  { user_id: "disc-samira", name: "Samira Hassan", avatar_url: null, xp: 610, level: 4, streak: 11, subjects: ["Cellular Respiration"] },
  { user_id: "disc-lucas", name: "Lucas Chen", avatar_url: null, xp: 245, level: 2, streak: 3, subjects: ["Linear Algebra"] },
  { user_id: "disc-priya", name: "Priya Nair", avatar_url: null, xp: 495, level: 3, streak: 6, subjects: ["AP Calculus & Mechanics"] },
];

export const INITIAL_FLASHCARDS: DemoFlashcard[] = [
  {
    id: "fc-1",
    subject: "Quantum Mechanics",
    question: "What does |Psi(x, t)|^2 represent according to the Born Rule?",
    answer: "The probability density of finding the particle near position x at time t.",
    created_at: hoursAgo(3),
  },
  {
    id: "fc-2",
    subject: "Cellular Respiration",
    question: "Which enzyme acts as the main allosteric pacemaker of glycolysis?",
    answer: "Phosphofructokinase (PFK), which is inhibited by high ATP and citrate levels.",
    created_at: daysAgo(1),
  },
  {
    id: "fc-3",
    subject: "Linear Algebra",
    question: "What is the Rank-Nullity Theorem for an m x n matrix A?",
    answer: "rank(A) + nullity(A) = n (the number of columns of A).",
    created_at: daysAgo(2),
  },
];

export const DEMO_QUIZ_BANK: DemoQuizItem[] = [
  {
    id: "qz-1",
    subject: "Quantum Mechanics",
    q: "In the photoelectric effect, increasing light intensity (while keeping frequency above threshold) increases:",
    options: [
      "Maximum kinetic energy of emitted electrons",
      "Number of emitted electrons (photoelectric current)",
      "The metal's work function",
      "The threshold frequency",
    ],
    correctIndex: 1,
    explanation: "Each photon carries energy h*nu. Higher intensity means more photons per second, ejecting more electrons without raising individual electron K_max.",
  },
  {
    id: "qz-2",
    subject: "Quantum Mechanics",
    q: "For a particle in a 1D infinite square well of width L, how does the energy E_n scale with quantum number n?",
    options: ["Proportional to n", "Proportional to n^2", "Inversely proportional to n^2", "Constant across levels"],
    correctIndex: 1,
    explanation: "E_n = (n^2 * pi^2 * hbar^2) / (2 * m * L^2), so energy grows quadratically with n.",
  },
  {
    id: "qz-3",
    subject: "Quantum Mechanics",
    q: "Which phenomenon enables Scanning Tunneling Microscopes (STM) to image single atoms?",
    options: [
      "Compton scattering",
      "Blackbody radiation",
      "Exponential barrier penetration (Quantum Tunneling)",
      "Zeeman splitting",
    ],
    correctIndex: 2,
    explanation: "Electrons tunnel across the vacuum gap between tip and sample with transmission probability exponentially sensitive to gap distance.",
  },
  {
    id: "qz-4",
    subject: "Cellular Respiration",
    q: "Where does glycolysis take place, and what is its net ATP yield per glucose?",
    options: [
      "Mitochondrial matrix; 32 ATP",
      "Cytosol; 2 ATP net",
      "Inner mitochondrial membrane; 26 ATP",
      "Intermembrane space; 4 ATP",
    ],
    correctIndex: 1,
    explanation: "Glycolysis runs anaerobically in the cytosol, spending 2 ATP and producing 4 ATP for a net gain of 2 ATP and 2 NADH.",
  },
  {
    id: "qz-5",
    subject: "Cellular Respiration",
    q: "What serves as the final electron acceptor at Complex IV of the mitochondrial electron transport chain?",
    options: ["NAD+", "Pyruvate", "Oxygen (O2)", "Carbon dioxide (CO2)"],
    correctIndex: 2,
    explanation: "O2 accepts electrons and combines with protons at Complex IV to form water (H2O).",
  },
  {
    id: "qz-6",
    subject: "Linear Algebra",
    q: "If A is a 4 x 7 matrix with rank 4, what is the dimension of its null space (nullity)?",
    options: ["0", "3", "4", "7"],
    correctIndex: 1,
    explanation: "By Rank-Nullity, rank(A) + nullity(A) = 7, so nullity(A) = 7 - 4 = 3.",
  },
  {
    id: "qz-7",
    subject: "Linear Algebra",
    q: "By the Spectral Theorem, any real symmetric matrix A = A^T is guaranteed to have:",
    options: [
      "Only positive determinants",
      "Real eigenvalues and orthogonal eigenvectors",
      "Zero trace",
      "All eigenvalues equal to 1",
    ],
    correctIndex: 1,
    explanation: "Real symmetric matrices always diagonalize via an orthogonal matrix Q: A = Q * D * Q^T with purely real eigenvalues.",
  },
];

export const CURATED_VIDEOS = [
  {
    id: "p7bzE1E5PMY",
    title: "Quantum Mechanics: Wavefunctions, Uncertainty & Schrodinger Equation",
    channel: "3Blue1Brown / Physics Visualized",
    tags: ["quantum", "mechanics", "physics", "schrodinger", "wavefunction", "tunneling"],
    thumb: "https://i.ytimg.com/vi/p7bzE1E5PMY/mqdefault.jpg",
  },
  {
    id: "MzRCDLre1b4",
    title: "Some light quantum mechanics (Bell's theorem & duality)",
    channel: "3Blue1Brown",
    tags: ["quantum", "photon", "duality", "physics"],
    thumb: "https://i.ytimg.com/vi/MzRCDLre1b4/mqdefault.jpg",
  },
  {
    id: "00jbG_cfGuQ",
    title: "ATP & Respiration: Crash Course Biology #7",
    channel: "CrashCourse",
    tags: ["cellular", "respiration", "biology", "atp", "glycolysis", "krebs"],
    thumb: "https://i.ytimg.com/vi/00jbG_cfGuQ/mqdefault.jpg",
  },
  {
    id: "eJ9Zjc-jdys",
    title: "Cellular Respiration (Glycolysis, Krebs Cycle, ETC)",
    channel: "Amoeba Sisters",
    tags: ["cellular", "respiration", "biology", "mitochondria", "chemiosmosis"],
    thumb: "https://i.ytimg.com/vi/eJ9Zjc-jdys/mqdefault.jpg",
  },
  {
    id: "PFDu9oVAE-g",
    title: "Eigenvectors and eigenvalues | Essence of linear algebra, chapter 14",
    channel: "3Blue1Brown",
    tags: ["linear", "algebra", "eigenvalue", "eigenvector", "matrix", "math"],
    thumb: "https://i.ytimg.com/vi/PFDu9oVAE-g/mqdefault.jpg",
  },
  {
    id: "fNk_zzaMoSs",
    title: "Vectors, span, basis, and linear independence",
    channel: "3Blue1Brown",
    tags: ["linear", "algebra", "vector", "basis", "rank", "math"],
    thumb: "https://i.ytimg.com/vi/fNk_zzaMoSs/mqdefault.jpg",
  },
];

export function buildInitialHeatmapCounts(): Record<string, number> {
  const counts: Record<string, number> = {};
  const today = new Date();
  for (let i = 0; i < 168; i++) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    const key = d.toISOString().split("T")[0];
    if (i < 9) {
      // Active 9-day streak matching profile.streak = 9
      counts[key] = i === 0 ? 2 : ((i * 7 + 3) % 3) + 1;
    } else {
      // Deterministic realistic study cadence
      const wave = (i * 13 + 5) % 11;
      counts[key] = wave <= 3 ? 0 : wave <= 6 ? 1 : wave <= 8 ? 2 : wave === 9 ? 3 : 4;
    }
  }
  return counts;
}
