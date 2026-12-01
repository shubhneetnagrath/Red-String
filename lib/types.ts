// Core domain types for Red String Theory

export type Theme =
  | "memory"
  | "solitude"
  | "fate"
  | "overthinking"
  | "wanderlust"
  | "connection"
  | "timing"
  | "strangers"
  | "coincidence"
  | "identity"
  | "longing"
  | "curiosity"
  | "hope"
  | "grief"
  | "comfort";

export interface Quote {
  id: string;
  text: string;
  attribution?: string;
  tags: Theme[];
  tone: "wistful" | "warm" | "mysterious" | "playful" | "tender";
}

export interface Letter {
  id: string;
  title: string;
  excerpt: string;
  body: string;
  theme: Theme;
  anonAuthor: string;
  recipientHint: string;
  createdAt: string;
}

export type LifeEventKind =
  | "lived"
  | "studied"
  | "visited"
  | "event"
  | "worked";

export interface LifeEvent {
  id: string;
  kind: LifeEventKind;
  place: string;
  detail: string;
  year: number;
  // normalized region for matching
  region?: string;
}

export interface Mystery {
  id: string;
  title: string;
  difficulty: "gentle" | "curious" | "twisting";
  story: string;
  cluesA: string[];
  cluesB: string[];
  meetingPoint: string;
  // board layout: 6x6 grid coordinates
  solutionA: { x: number; y: number }[];
  solutionB: { x: number; y: number }[];
}

export interface ThreadNode {
  id: string;
  kind: "person" | "quote" | "memory" | "letter" | "place" | "mystery";
  label: string;
  sublabel?: string;
  // layout position (0..1) for the thread map
  x: number;
  y: number;
  discovered: boolean;
  privateInfo?: boolean;
}

export interface ThreadEdge {
  from: string;
  to: string;
  // 0 = inferred, 1 = confirmed
  strength: number;
  reason: string;
}

export interface PossibleConnection {
  id: string;
  anonName: string;
  intro: string;
  shared: string[];
  explanation: string;
  distanceKm?: number;
  confirmed: boolean;
  recommendedThought?: string;
}

export interface Badge {
  id: string;
  name: string;
  description: string;
  icon: string; // lucide icon name
}

export interface Profile {
  id: string;
  displayName: string; // anonymous handle
  createdAt: string;
  // onboarding
  answers: Record<string, string>;
  selectedQuoteIds: string[];
  savedThoughtIds: string[];
  // AI-generated signature
  summary: string;
  interests: string[];
  themes: Theme[];
  conversationThemes: string[];
  curiosityProfile: string;
  connectionStyle: string;
  // personal data the user chose to share for matching
  lifeEvents: LifeEvent[];
  badges: string[];
  // privacy controls
  privacy: {
    revealIdentity: boolean;
    revealLocation: boolean;
    revealTimeline: boolean;
    allowLetters: boolean;
    allowDiscovery: boolean;
  };
}

export interface NotificationItem {
  id: string;
  kind: "reply" | "connection" | "clue" | "daily" | "milestone" | "moderation";
  title: string;
  body: string;
  createdAt: string;
  read: boolean;
}
