import type {
  Quote,
  Letter,
  Mystery,
  Badge,
  PossibleConnection,
  ThreadNode,
  ThreadEdge,
  LifeEvent,
  NotificationItem,
} from "./types";

// ---------------------------------------------------------------------------
// Onboarding questions
// ---------------------------------------------------------------------------
export const ONBOARDING = [
  {
    id: "coincidence",
    prompt: "Do you believe coincidences have meanings?",
    sub: "There are no wrong answers — only your answer.",
    options: [
      { value: "Always", label: "Always. Nothing is random." },
      { value: "Sometimes", label: "Sometimes, when they land just right." },
      { value: "Rarely", label: "Rarely, but I notice them." },
      { value: "Never", label: "Never. I like the order of things." },
    ],
  },
  {
    id: "conversation",
    prompt: "What kind of conversations stay with you?",
    sub: "The ones you think about on the walk home.",
    options: [
      { value: "Honest", label: "Honest, even if a little uncomfortable." },
      { value: "Imaginative", label: "Imaginative, about worlds that don't exist." },
      { value: "Quiet", label: "Quiet, where silence is also a reply." },
      { value: "Playful", label: "Playful, full of half-jokes and timing." },
    ],
  },
  {
    id: "draw",
    prompt: "Are you more drawn to memories, mysteries, or possibilities?",
    sub: "Where does your attention naturally rest?",
    options: [
      { value: "Memories", label: "Memories — the past I keep revisiting." },
      { value: "Mysteries", label: "Mysteries — what I haven't solved." },
      { value: "Possibilities", label: "Possibilities — what could still happen." },
    ],
  },
  {
    id: "understood",
    prompt: "What is something you wish someone understood about you?",
    sub: "A sentence you'd hand to a stranger.",
    options: [
      { value: "I overthink", label: "That I overthink because I care." },
      { value: "I seem fine", label: "That I seem fine more than I am." },
      { value: "I am curious", label: "That I'm curious about almost everything." },
      { value: "I am cautious", label: "That I'm cautious, not cold." },
    ],
  },
  {
    id: "encounter",
    prompt: "Do you prefer unexpected encounters or familiar connections?",
    sub: "Both are allowed. Which pulls you first?",
    options: [
      { value: "Unexpected", label: "Unexpected — a stranger rearranges my day." },
      { value: "Familiar", label: "Familiar — the warmth of the known." },
      { value: "Both", label: "Both, in their own season." },
    ],
  },
  {
    id: "phase",
    prompt: "Which describes your current phase of life?",
    sub: "A word you'd give a letter to your future self.",
    options: [
      { value: "Becoming", label: "Becoming — figuring out who I am." },
      { value: "Rebuilding", label: "Rebuilding — putting pieces back." },
      { value: "Wandering", label: "Wandering — no map, and that's ok." },
      { value: "Settling", label: "Settling — learning to stay." },
    ],
  },
];

// ---------------------------------------------------------------------------
// Quotes (used across onboarding, Threadboard, archive, thread map)
// ---------------------------------------------------------------------------
export const QUOTES: Quote[] = [
  { id: "q1", text: "Maybe we have already crossed paths.", tone: "mysterious", tags: ["strangers", "fate"], attribution: "Red String" },
  { id: "q2", text: "Some people feel familiar before you know their name.", tone: "warm", tags: ["strangers", "connection"], attribution: "Red String" },
  { id: "q3", text: "Not every coincidence is random.", tone: "mysterious", tags: ["coincidence", "fate"], attribution: "Red String" },
  { id: "q4", text: "Some conversations arrive at exactly the right time.", tone: "tender", tags: ["timing", "connection"], attribution: "Red String" },
  { id: "q5", text: "I miss the version of myself that didn't overthink everything.", tone: "wistful", tags: ["overthinking", "identity"], attribution: "Editorial demo thought" },
  { id: "q6", text: "I wish I could experience life without constantly predicting what happens next.", tone: "wistful", tags: ["overthinking", "identity"], attribution: "Editorial demo thought" },
  { id: "q7", text: "There is a particular loneliness in being understood too late.", tone: "wistful", tags: ["solitude", "grief"], attribution: "Editorial demo thought" },
  { id: "q8", text: "I keep the windows open in case a conversation wanders in.", tone: "playful", tags: ["curiosity", "connection"], attribution: "Editorial demo thought" },
  { id: "q9", text: "Every city I visit feels like a question I haven't finished asking.", tone: "wistful", tags: ["wanderlust", "curiosity"], attribution: "Editorial demo thought" },
  { id: "q10", text: "Some doors are only opened by two people at once.", tone: "mysterious", tags: ["connection", "fate"], attribution: "Red String" },
  { id: "q11", text: "I remember the feeling of a place more than the place itself.", tone: "tender", tags: ["memory", "comfort"], attribution: "Editorial demo thought" },
  { id: "q12", text: "The right person at the wrong time is still the right person.", tone: "tender", tags: ["timing", "connection"], attribution: "Editorial demo thought" },
  { id: "q13", text: "I collect coincidences the way other people collect stamps.", tone: "playful", tags: ["coincidence", "curiosity"], attribution: "Editorial demo thought" },
  { id: "q14", text: "A stranger's song once kept me company for a whole winter.", tone: "warm", tags: ["strangers", "comfort"], attribution: "Editorial demo thought" },
  { id: "q15", text: "I think the universe sends drafts before the final version.", tone: "mysterious", tags: ["fate", "timing"], attribution: "Red String" },
  { id: "q16", text: "What if the person you needed was always one thread away?", tone: "mysterious", tags: ["strangers", "fate"], attribution: "Red String" },
  { id: "q17", text: "I have unanswered letters to people I never met.", tone: "wistful", tags: ["longing", "strangers"], attribution: "Editorial demo thought" },
  { id: "q18", text: "Comfort is a small, ordinary kind of magic.", tone: "warm", tags: ["comfort", "connection"], attribution: "Editorial demo thought" },
  { id: "q19", text: "We are all just timing wearing a costume.", tone: "playful", tags: ["timing", "coincidence"], attribution: "Editorial demo thought" },
  { id: "q20", text: "I want to be the reason someone believes in good strangers again.", tone: "tender", tags: ["hope", "connection"], attribution: "Editorial demo thought" },
  { id: "q21", text: "Memory is the only place I can still visit you.", tone: "wistful", tags: ["memory", "grief"], attribution: "Editorial demo thought" },
  { id: "q22", text: "The map was never the point. The meeting was.", tone: "mysterious", tags: ["fate", "connection"], attribution: "Red String" },
  { id: "q23", text: "I am learning to arrive before I overthink leaving.", tone: "warm", tags: ["overthinking", "identity"], attribution: "Editorial demo thought" },
  { id: "q24", text: "Some threads are invisible until you pull.", tone: "mysterious", tags: ["coincidence", "fate"], attribution: "Red String" },
];

// ---------------------------------------------------------------------------
// Letters (anonymous, matched by theme)
// ---------------------------------------------------------------------------
export const LETTERS: Letter[] = [
  {
    id: "l1",
    title: "To whoever remembers the summer of '19",
    excerpt: "You were a stranger on a train platform and you lent me your charger...",
    body: "You were a stranger on a train platform and you lent me your charger for twenty minutes. We didn't exchange names. I think about you whenever my phone dies. Thank you for the small, unspectacular kindness. I hope life has been gentle with you.",
    theme: "comfort",
    anonAuthor: "Traveler 04",
    recipientHint: "Anyone who believes in small kindnesses",
    createdAt: "2026-11-20",
  },
  {
    id: "l2",
    title: "A question I wish someone would answer",
    excerpt: "How do you stay soft in a world that rewards being hard?...",
    body: "How do you stay soft in a world that rewards being hard? I keep choosing tenderness and it keeps costing me. Is it worth it? Tell me honestly, stranger. I'm not looking for comfort. I'm looking for the truth from someone who doesn't owe me anything.",
    theme: "identity",
    anonAuthor: "Soft Shell",
    recipientHint: "Someone who has chosen tenderness anyway",
    createdAt: "2026-11-22",
  },
  {
    id: "l3",
    title: "The coincidence I never told anyone",
    excerpt: "I moved cities and found the exact café from a dream I'd had years before...",
    body: "I moved cities and found the exact café from a dream I'd had years before — same crooked chair, same song on the radio. I sat there for an hour convinced the universe had a sense of humor. I never told anyone because it sounds insane. But you might understand.",
    theme: "coincidence",
    anonAuthor: "Dreamer 11",
    recipientHint: "Anyone who trusts their weird little signs",
    createdAt: "2026-11-18",
  },
  {
    id: "l4",
    title: "Advice I wish I'd received at 20",
    excerpt: "The version of you that overthinks the party is not the version people remember...",
    body: "The version of you that overthinks the party is not the version people remember. They remember the laugh, the question you asked, the way you listened. Be a little more forgiving of the narrator in your head. He's doing his best and he's usually wrong about the ending.",
    theme: "overthinking",
    anonAuthor: "Older Stranger",
    recipientHint: "Anyone who lives inside their own head",
    createdAt: "2026-11-15",
  },
  {
    id: "l5",
    title: "A memory I want to preserve",
    excerpt: "My grandmother taught me to tie a knot that never comes undone...",
    body: "My grandmother taught me to tie a knot that never comes undone. She said some connections are like that — they hold even when you can't see both ends. I lost her last year. I'm writing this so the knot outlives me. If you read this, you're holding one end now.",
    theme: "memory",
    anonAuthor: "Knot Keeper",
    recipientHint: "Anyone who has lost and kept someone",
    createdAt: "2026-11-10",
  },
  {
    id: "l6",
    title: "To the person who almost sat next to me",
    excerpt: "The train was delayed and you chose the other car...",
    body: "The train was delayed and you chose the other car. For one second our eyes met through the glass and then you were gone. I'll never know if we'd have had the best conversation of our lives or nothing at all. Either way, thank you for the almost.",
    theme: "strangers",
    anonAuthor: "Window Seat",
    recipientHint: "Anyone who believes in almosts",
    createdAt: "2026-11-08",
  },
  {
    id: "l7",
    title: "What I can't stop thinking about",
    excerpt: "Why do we feel most alive in the moments we can't keep?...",
    body: "Why do we feel most alive in the moments we can't keep? A sunset, a song, a stranger's laugh — the very fact that they end is what makes them glow. I can't stop thinking about this. Maybe that's the whole point. Maybe we're supposed to notice.",
    theme: "longing",
    anonAuthor: "Ephemeral",
    recipientHint: "Anyone who notices the light",
    createdAt: "2026-11-05",
  },
  {
    id: "l8",
    title: "A hope I'm afraid to say out loud",
    excerpt: "I hope one day I meet someone who already knows the references...",
    body: "I hope one day I meet someone who already knows the references — the songs, the inside jokes, the weird little rituals — without me having to explain. Not a twin, just a familiar stranger. Someone the thread was always pulling me toward. I'm not in a rush. I just believe it's out there.",
    theme: "hope",
    anonAuthor: "Believer",
    recipientHint: "Anyone still believing in the thread",
    createdAt: "2026-11-01",
  },
];

// ---------------------------------------------------------------------------
// Demo people (for Paths Crossed & Possible Connections)
// Each has voluntarily shared life events. Matching is CONFIRMED only where
// events literally overlap; everything else is clearly labeled INFERRED.
// ---------------------------------------------------------------------------
export const DEMO_PEOPLE: {
  id: string;
  anonName: string;
  intro: string;
  lifeEvents: LifeEvent[];
  interests: string[];
  themes: string[];
}[] = [
  {
    id: "p1",
    anonName: "Traveler 04",
    intro: "Writes letters to strangers on delayed trains. Believes in small kindnesses.",
    lifeEvents: [
      { id: "p1e1", kind: "visited", place: "Chandigarh", detail: "A weekend of rain and bookshops", year: 2023 },
      { id: "p1e2", kind: "event", place: "NH7 Weekender", detail: "A music festival in Pune", year: 2024 },
      { id: "p1e3", kind: "studied", place: "Punjab University", detail: "Literature", year: 2022 },
    ],
    interests: ["comfort", "strangers", "memory"],
    themes: ["Comfort", "Strangers", "Memory"],
  },
  {
    id: "p2",
    anonName: "Dreamer 11",
    intro: "Trusts weird little signs. Maps coincide with dreams more than they should.",
    lifeEvents: [
      { id: "p2e1", kind: "lived", place: "Chandigarh", detail: "Two years near the lake", year: 2023 },
      { id: "p2e2", kind: "event", place: "NH7 Weekender", detail: "Same festival, different stage", year: 2024 },
      { id: "p2e3", kind: "visited", place: "Punjab", detail: "Family wedding", year: 2024 },
    ],
    interests: ["coincidence", "mystery", "wanderlust"],
    themes: ["Coincidence", "Curiosity", "Wanderlust"],
  },
  {
    id: "p3",
    anonName: "Soft Shell",
    intro: "Chooses tenderness even when it costs. Asks hard questions to kind strangers.",
    lifeEvents: [
      { id: "p3e1", kind: "studied", place: "Delhi", detail: "Design school", year: 2021 },
      { id: "p3e2", kind: "visited", place: "Jaipur", detail: "A residency", year: 2023 },
      { id: "p3e3", kind: "lived", place: "Bengaluru", detail: "Since 2024", year: 2024 },
    ],
    interests: ["identity", "connection", "overthinking"],
    themes: ["Identity", "Connection", "Overthinking"],
  },
  {
    id: "p4",
    anonName: "Knot Keeper",
    intro: "Keeps what others lose. Writes to preserve, not to perform.",
    lifeEvents: [
      { id: "p4e1", kind: "lived", place: "Ludhiana", detail: "Childhood", year: 2018 },
      { id: "p4e2", kind: "visited", place: "Amritsar", detail: "Every winter", year: 2023 },
      { id: "p4e3", kind: "event", place: "Literature Festival", detail: "Jaipur", year: 2024 },
    ],
    interests: ["memory", "grief", "comfort"],
    themes: ["Memory", "Grief", "Comfort"],
  },
  {
    id: "p5",
    anonName: "Believer",
    intro: "Still believes the thread is pulling. Writes hopes out loud to no one.",
    lifeEvents: [
      { id: "p5e1", kind: "visited", place: "Chandigarh", detail: "A conference", year: 2023 },
      { id: "p5e2", kind: "studied", place: "Punjab University", detail: "Physics", year: 2022 },
      { id: "p5e3", kind: "event", place: "NH7 Weekender", detail: "Camped nearby", year: 2024 },
    ],
    interests: ["hope", "fate", "connection"],
    themes: ["Hope", "Fate", "Connection"],
  },
];

// ---------------------------------------------------------------------------
// Mysteries for Two Halves of a Map
// ---------------------------------------------------------------------------
export const MYSTERIES: Mystery[] = [
  {
    id: "m1",
    title: "The Gentle Thread",
    difficulty: "gentle",
    story:
      "Two strangers receive halves of the same map of a forgotten library. Only where your marks meet will the meeting point appear.",
    cluesA: [
      "Begin at the oldest shelf, the one that smells of rain.",
      "Your first mark points to the warm reading lamp.",
      "Follow the light to the threshold.",
    ],
    cluesB: [
      "You hold the other half of the red key.",
      "Your mark meets theirs only at the door.",
      "Together, step through.",
    ],
    meetingPoint: "The forgotten library's reading room",
    solutionA: [{ x: 1, y: 1 }, { x: 3, y: 2 }, { x: 4, y: 4 }],
    solutionB: [{ x: 5, y: 5 }, { x: 3, y: 4 }, { x: 4, y: 4 }],
  },
  {
    id: "m2",
    title: "The Curious Thread",
    difficulty: "curious",
    story:
      "A night train splits a single ticket in two. Each of you holds a half; the destination is written where the crease aligns.",
    cluesA: [
      "Board at the platform that faces the sea.",
      "Your mark is the window seat, third car.",
      "The crease points east, then north.",
    ],
    cluesB: [
      "You hold the stub with the date.",
      "Your mark is the corridor, third car.",
      "Where the crease folds, the train stops.",
    ],
    meetingPoint: "The seaside terminus at dawn",
    solutionA: [{ x: 0, y: 3 }, { x: 2, y: 3 }, { x: 3, y: 1 }],
    solutionB: [{ x: 5, y: 3 }, { x: 3, y: 3 }, { x: 3, y: 1 }],
  },
  {
    id: "m3",
    title: "The Knotted Thread",
    difficulty: "twisting",
    story:
      "An old telegraph office hides a message that only resolves when both halves are read against each other — ignore the louder line.",
    cluesA: [
      "Start at the quieter wire, not the bright one.",
      "Your mark erases the second letter they send.",
      "Trust the pause, not the punctuation.",
    ],
    cluesB: [
      "You hold the louder wire's half.",
      "Your mark confirms the first letter only.",
      "The truth is in what you both omit.",
    ],
    meetingPoint: "The telegraph office at the hour the wires go quiet",
    solutionA: [{ x: 1, y: 5 }, { x: 2, y: 3 }, { x: 1, y: 1 }],
    solutionB: [{ x: 4, y: 5 }, { x: 4, y: 3 }, { x: 1, y: 1 }],
  },
];

// ---------------------------------------------------------------------------
// Badges (collectible thread milestones)
// ---------------------------------------------------------------------------
export const BADGES: Badge[] = [
  { id: "b1", name: "First Thread", description: "Saved your first thought.", icon: "Sparkle" },
  { id: "b2", name: "Shared Thought", description: "Completed your first shared thought.", icon: "Heart" },
  { id: "b3", name: "Pathfinder", description: "Discovered your first timeline overlap.", icon: "MapPin" },
  { id: "b4", name: "Letter Writer", description: "Sent your first anonymous letter.", icon: "Mail" },
  { id: "b5", name: "Mystery Solved", description: "Completed a shared mystery.", icon: "KeyRound" },
  { id: "b6", name: "Echo Finder", description: "Found a coincidence between strangers.", icon: "Waves" },
  { id: "b7", name: "Cartographer", description: "Grew your thread map beyond ten nodes.", icon: "Network" },
  { id: "b8", name: "Keeper", description: "Built a thread collection of five.", icon: "BookMarked" },
];

// ---------------------------------------------------------------------------
// Thread Map — initial seed graph (user node + a few discovered)
// ---------------------------------------------------------------------------
export const MAP_SEED_NODES: ThreadNode[] = [
  { id: "u", kind: "person", label: "You", x: 0.5, y: 0.5, discovered: true },
  { id: "q1n", kind: "quote", label: "Maybe we have already crossed paths", x: 0.28, y: 0.32, discovered: true },
  { id: "q5n", kind: "quote", label: "I miss the version of myself…", x: 0.72, y: 0.3, discovered: true },
  { id: "p1n", kind: "person", label: "Traveler 04", x: 0.22, y: 0.68, discovered: false },
  { id: "p2n", kind: "person", label: "Dreamer 11", x: 0.78, y: 0.7, discovered: false },
  { id: "ln", kind: "letter", label: "A letter to the train platform", x: 0.5, y: 0.16, discovered: false },
];

export const MAP_SEED_EDGES: ThreadEdge[] = [
  { from: "u", to: "q1n", strength: 1, reason: "Example connection · quote" },
  { from: "u", to: "q5n", strength: 1, reason: "Example connection · thought" },
];

export const SEED_NOTIFICATIONS: NotificationItem[] = [
  {
    id: "n1",
    kind: "daily",
    title: "Your Daily Thread is ready",
    body: "A new thought has been drawn for you today.",
    createdAt: "2026-12-01T08:00:00Z",
    read: false,
  },
  {
    id: "n2",
    kind: "connection",
    title: "A possible connection",
    body: "Explore a fictional sample profile with similar interests. No live people or distances are shown.",
    createdAt: "2026-11-30T19:20:00Z",
    read: false,
  },
];
