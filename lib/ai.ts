// ============================================================================
// RED STRING THEORY — Deterministic AI Service Layer (Demo Mode)
// ----------------------------------------------------------------------------
// This module provides genuine, working "AI" functionality WITHOUT any external
// API: semantic embeddings (concept-vector + hashed word vectors), cosine
// similarity, theme classification, and template-based generation for
// signatures, puzzles, explanations and reflections.
//
// It is intentionally deterministic so the demo is reproducible and never
// fabricates a "match" as if it were destiny. A real LLM/embedding service can
// be swapped in behind the same function signatures (see app/api and README).
// ============================================================================

import type { Theme } from "./types";

// ---- Deterministic PRNG ----------------------------------------------------
function mulberry32(seed: number) {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function hashStr(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

const DIM = 220;

// ---- Concept map (lightweight "semantic" layer) ----------------------------
// Each concept maps a set of surface words to one shared direction vector.
const CONCEPT_WORDS: Record<string, string[]> = {
  memory: ["memory", "memories", "remember", "remembered", "nostalgia", "childhood", "past", "reminisce"],
  solitude: ["alone", "lonely", "loneliness", "solitude", "isolated", "quiet", "silence", "lonesome"],
  fate: ["fate", "destiny", "meant", "destined", "meant-to-be", "universe", "universe", "meant", "predestined"],
  overthinking: ["overthink", "overthinking", "anxious", "anxiety", "worry", "worried", "ruminate", "spiral", "doubt"],
  wanderlust: ["travel", "traveled", "travelled", "wander", "wanderlust", "journey", "explore", "abroad", "trip", "road"],
  connection: ["connection", "connect", "connected", "closeness", "together", "belong", "belonging", "intimacy"],
  timing: ["timing", "time", "moment", "moments", "timely", "right-time", "late", "early", "when"],
  strangers: ["stranger", "strangers", "unknown", "familiar", "someone", "anyone", "people", "person"],
  coincidence: ["coincidence", "coincidences", "random", "chance", "accident", "synchronicity", "meant"],
  identity: ["myself", "identity", "who-i-am", "self", "version", "become", "becoming", "changed"],
  longing: ["miss", "missing", "longing", "yearn", "yearning", "wish", "want", "ache", "crave"],
  curiosity: ["curious", "curiosity", "wonder", "question", "questions", "mystery", "mysterious", "unknown"],
  hope: ["hope", "hopeful", "optimistic", "light", "better", "someday", "maybe", "possibility"],
  grief: ["grief", "grieve", "loss", "lost", "sad", "sadness", "goodbye", "mourn", "hurt"],
  comfort: ["comfort", "safe", "safety", "warm", "warmth", "home", "soft", "gentle", "calm"],
};

// Build a fixed, normalized direction vector for each concept (seeded).
const CONCEPT_VEC: Record<string, number[]> = (() => {
  const rng = mulberry32(1337);
  const out: Record<string, number[]> = {};
  for (const key of Object.keys(CONCEPT_WORDS)) {
    const v = Array.from({ length: DIM }, () => rng() * 2 - 1);
    const norm = Math.sqrt(v.reduce((s, x) => s + x * x, 0)) || 1;
    out[key] = v.map((x) => x / norm);
  }
  return out;
})();

const STOP = new Set(
  "the a an and or but if then of to in on at for with without is are was were be been being i you he she they we it this that these those my your his her their our me us him them as so not no do does did have has had will would can could should may might must about into over under between out up down by from than too very just also more most some any all each both few many much such own same other which who whom what when where why how am are".split(
    " "
  )
);

function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, " ")
    .split(/\s+/)
    .filter((t) => t.length > 1 && !STOP.has(t));
}

// Resolve a token to a concept key (if any).
function conceptOf(token: string): string | null {
  for (const key of Object.keys(CONCEPT_WORDS)) {
    if (CONCEPT_WORDS[key].includes(token)) return key;
  }
  // fuzzy prefix match
  for (const key of Object.keys(CONCEPT_WORDS)) {
    if (CONCEPT_WORDS[key].some((w) => w.startsWith(token.slice(0, 5)) && token.length >= 4))
      return key;
  }
  return null;
}

// Embed text as a deterministic semantic vector.
export function embed(text: string): number[] {
  const vec = new Array(DIM).fill(0);
  const tokens = tokenize(text);
  if (tokens.length === 0) return vec;
  let weight = 0;
  for (const tok of tokens) {
    const c = conceptOf(tok);
    if (c) {
      const cv = CONCEPT_VEC[c];
      for (let i = 0; i < DIM; i++) vec[i] += cv[i] * 1.4;
      weight += 1.4;
    } else {
      // surface vector from a stable hash into the space
      const rng = mulberry32(hashStr(tok));
      const sv = Array.from({ length: DIM }, () => rng() * 2 - 1);
      const norm = Math.sqrt(sv.reduce((s, x) => s + x * x, 0)) || 1;
      for (let i = 0; i < DIM; i++) vec[i] += (sv[i] / norm) * 0.5;
      weight += 0.5;
    }
  }
  const norm = Math.sqrt(vec.reduce((s, x) => s + x * x, 0)) || 1;
  return vec.map((x) => x / norm);
}

export function cosine(a: number[], b: number[]): number {
  let dot = 0;
  for (let i = 0; i < a.length; i++) dot += a[i] * b[i];
  return dot; // both already normalized
}

// Classify dominant themes from text.
export function classifyThemes(text: string): Theme[] {
  const tokens = tokenize(text);
  const scores: Record<string, number> = {};
  for (const tok of tokens) {
    const c = conceptOf(tok);
    if (c) scores[c] = (scores[c] || 0) + 1;
  }
  return Object.entries(scores)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 4)
    .map(([k]) => k as Theme);
}

// Shared concepts between two texts (for explanation).
function sharedConcepts(a: string, b: string): string[] {
  const ca = new Set(tokenize(a).map(conceptOf).filter(Boolean) as string[]);
  const cb = new Set(tokenize(b).map(conceptOf).filter(Boolean) as string[]);
  return [...ca].filter((c) => cb.has(c));
}

// ---- Generation ------------------------------------------------------------

const THEME_LABEL: Record<Theme, string> = {
  memory: "Memory",
  solitude: "Solitude",
  fate: "Fate & Timing",
  overthinking: "Overthinking",
  wanderlust: "Wanderlust",
  connection: "Connection",
  timing: "The Right Moment",
  strangers: "Strangers & Familiarity",
  coincidence: "Coincidence",
  identity: "Identity",
  longing: "Longing",
  curiosity: "Curiosity",
  hope: "Hope",
  grief: "Grief",
  comfort: "Comfort",
};

export function themeLabel(t: Theme): string {
  return THEME_LABEL[t];
}

// Explain a semantic coincidence between two pieces of text.
export function explainCoincidence(
  a: string,
  b: string,
  sim: number
): { label: string; reason: string } {
  const shared = sharedConcepts(a, b);
  const pct = Math.round(sim * 100);
  let label = "Two different thoughts. One surprisingly familiar feeling.";
  if (sim > 0.82)
    label = "Almost the same thought, written by two different people.";
  else if (sim > 0.6)
    label = "A quiet echo between two minds that never met.";
  else if (sim > 0.4)
    label = "A faint thread you may not have noticed.";

  let reason: string;
  if (shared.length > 0) {
    const names = shared
      .slice(0, 3)
      .map((s) => THEME_LABEL[s as Theme]?.toLowerCase() || s)
      .join(", ");
    reason = `Both reach for ${names}. The phrasing differs, but the feeling underneath is close (${pct}% resonance).`;
  } else {
    reason = `The words don't overlap, yet the emotional shape aligns (${pct}% resonance). Sometimes meaning hides beneath different language.`;
  }
  return { label, reason };
}

// Pick a personalized thought for the user, avoiding repeats where possible.
export function pickThought(
  candidates: { id: string; text: string; tags: Theme[] }[],
  userThemes: Theme[],
  historyIds: string[],
  salt: number
): { thought: { id: string; text: string }; score: number } {
  const rng = mulberry32(salt);
  let best: { id: string; text: string } | null = null;
  let bestScore = -Infinity;
  const shuffled = [...candidates].sort(() => rng() - 0.5);
  for (const c of shuffled) {
    let score = 0;
    for (const t of c.tags) if (userThemes.includes(t)) score += 1.2;
    if (historyIds.includes(c.id)) score -= 1.5;
    score += rng() * 0.6; // gentle variety
    if (score > bestScore) {
      bestScore = score;
      best = { id: c.id, text: c.text };
    }
  }
  return { thought: best ?? shuffled[0], score: bestScore };
}

// Generate a Thread Signature from onboarding answers + chosen quotes.
export function generateSignature(params: {
  answers: Record<string, string>;
  selectedQuotes: { text: string; tags: Theme[] }[];
  savedThoughtIds: string[];
}): {
  summary: string;
  interests: string[];
  themes: Theme[];
  conversationThemes: string[];
  curiosityProfile: string;
  connectionStyle: string;
} {
  const allTags = [...params.selectedQuotes.flatMap((q) => q.tags), ...classifyThemes(Object.values(params.answers).join(" "))];
  const themeCounts: Record<string, number> = {};
  for (const t of allTags) themeCounts[t] = (themeCounts[t] || 0) + 1;
  const themes = (Object.entries(themeCounts).sort((a, b) => b[1] - a[1]).slice(0, 4).map(([k]) => k) as Theme[]);

  const a = params.answers;
  const drawTo = (a["draw"] || "").toLowerCase(); // memories / mysteries / possibilities
  const encounter = (a["encounter"] || "").toLowerCase(); // unexpected / familiar
  const phase = a["phase"] || "";

  const interests = themes.map((t) => THEME_LABEL[t]);
  if (drawTo.includes("memor")) interests.push("Quiet reflection");
  if (drawTo.includes("myster")) interests.push("Unanswered questions");
  if (drawTo.includes("possib")) interests.push("What could be");

  const curiosityProfile =
    drawTo.includes("myster")
      ? "You are pulled toward what is unresolved — the half-told story, the door left ajar."
      : drawTo.includes("memor")
      ? "You move through the world with a soft attachment to the past, noticing what others forget."
      : drawTo.includes("possib")
      ? "You are oriented toward possibility, always sensing the version of life that hasn't happened yet."
      : "You hold curiosity and caution in balance, open to the unexpected but unhurried.";

  const connectionStyle =
    encounter.includes("unexpected")
      ? "You lean into serendipity — a stranger's sentence can rearrange your afternoon."
      : encounter.includes("familiar")
      ? "You value the slow warmth of the known, but remain open to a kindred stranger."
      : "You meet people somewhere between intention and chance.";

  const phaseLine = phase
    ? ` Right now you describe this chapter of your life as “${phase}.”`
    : "";

  const summary = `Your thread is drawn in ${themes
    .slice(0, 2)
    .map((t) => THEME_LABEL[t]?.toLowerCase())
    .filter(Boolean)
    .join(" and ") || "quiet, thoughtful lines"}. ${curiosityProfile}${phaseLine}`;

  const conversationThemes = [
    ...new Set([
      ...(themes.includes("memory") ? ["A memory you can't explain"] : []),
      ...(themes.includes("fate") || themes.includes("coincidence")
        ? ["A coincidence that stayed with you"]
        : []),
      ...(themes.includes("longing") ? ["Something you wish you'd said"]
        : []),
      ...(themes.includes("wanderlust") ? ["A place that changed you"] : []),
      ...(themes.includes("identity") ? ["A version of yourself"] : []),
    ]),
  ];
  if (conversationThemes.length === 0)
    conversationThemes.push("A small moment that meant more than it should");

  return {
    summary,
    interests,
    themes,
    conversationThemes,
    curiosityProfile,
    connectionStyle,
  };
}

// Generate an AI-style puzzle for Two Halves of a Map.
export function generatePuzzle(difficulty: "gentle" | "curious" | "twisting") {
  const rng = mulberry32(
    hashStr(difficulty + Math.floor(Date.now() / 60000))
  );
  const settings = [
    "a forgotten library",
    "a night train",
    "a seaside town",
    "an old telegraph office",
    "a rooftop garden",
    "a museum after hours",
  ];
  const objects = [
    "a red key",
    "a torn ticket",
    "a compass with no north",
    "a pressed flower",
    "a recorded message",
    "a map with one edge missing",
  ];
  const place = settings[Math.floor(rng() * settings.length)];
  const obj = objects[Math.floor(rng() * objects.length)];
  const cluesA = [
    `Begin where ${place} keeps its oldest secret.`,
    `The first mark points toward ${obj}.`,
    difficulty === "twisting"
      ? "Ignore the obvious arrow; the truth is one step left."
      : "Follow the warmer light.",
  ];
  const cluesB = [
    `You hold the other half of ${obj}.`,
    `Your mark meets theirs only at the threshold.`,
    difficulty === "twisting"
      ? "Trust the quieter line, not the louder one."
      : "Meet at the place the two lines cross.",
  ];
  const meetingPoint = place;
  return {
    title: `The ${difficulty === "twisting" ? "Knotted" : difficulty === "curious" ? "Curious" : "Gentle"} Thread`,
    story: `Two strangers receive halves of the same map. Only together can they find where ${place} hides ${obj}.`,
    cluesA,
    cluesB,
    meetingPoint,
    difficulty,
  };
}

// Weekly reflection (private, reflective not competitive).
export function generateReflection(stats: {
  ideas: number;
  similarities: number;
  mysteries: number;
  letters: number;
}): string {
  const parts: string[] = [];
  parts.push(
    `This week you explored ${stats.ideas} idea${stats.ideas === 1 ? "" : "s"}.`
  );
  if (stats.similarities > 0)
    parts.push(
      `You discovered ${stats.similarities} surprising similarit${
        stats.similarities === 1 ? "y" : "ies"
      } between strangers.`
    );
  if (stats.mysteries > 0)
    parts.push(`You completed ${stats.mysteries} shared myster${
      stats.mysteries === 1 ? "y" : "ies"
    }.`);
  if (stats.letters > 0)
    parts.push(`You sent or received ${stats.letters} letter${
      stats.letters === 1 ? "" : "s"
    }.`);
  if (parts.length === 1)
    parts.push("Even a single quiet thought is a thread worth keeping.");
  return parts.join(" ");
}

// "If We Had Met" — clearly labeled fiction.
export function ifWeHadMet(a: string, b: string): string {
  return `Imagine, as fiction: you and a stranger share ${a.toLowerCase()} and ${b.toLowerCase()}. In a story that never happened, you might have met at a window seat during a rain that lasted three days, trading the small truths you never say aloud. None of this occurred. It is only a possibility — one thread of many that the red string lets you imagine.`;
}

export const AI_MODE = "deterministic-demo" as const;
