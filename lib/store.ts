"use client";

import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import type {
  Profile,
  LifeEvent,
  PossibleConnection,
  Letter,
  ThreadNode,
  ThreadEdge,
  NotificationItem,
  Theme,
} from "./types";
import { generateSignature } from "./ai";
import {
  QUOTES,
  LETTERS,
  MAP_SEED_NODES,
  MAP_SEED_EDGES,
  SEED_NOTIFICATIONS,
} from "./seed";

const noopStorage = {
  getItem: () => null,
  setItem: () => {},
  removeItem: () => {},
};

let idCounter = 0;
const uid = (p: string) => `${p}_${Date.now().toString(36)}_${(idCounter++).toString(36)}`;

export type ArchiveCategory =
  | "almost-met"
  | "thoughts"
  | "letters"
  | "coincidences"
  | "mysteries"
  | "similarities";

interface AppState {
  hydrated: boolean;
  authed: boolean;
  profile: Profile | null;

  savedThoughts: string[];
  discoveredConnections: PossibleConnection[];
  sentLetters: Letter[];
  receivedLetterIds: string[];
  unsentThoughts: { id: string; text: string; createdAt: string }[];

  threadNodes: ThreadNode[];
  threadEdges: ThreadEdge[];

  notifications: NotificationItem[];
  badges: string[];
  archive: Record<ArchiveCategory, string[]>;

  lastCoincidenceCheck: string;
  dailyThreadDate: string | null;
  dailyThoughtId: string | null;

  // persistence flag
  setHydrated: () => void;

  // onboarding / profile
  completeOnboarding: (answers: Record<string, string>, quoteIds: string[]) => void;
  updateProfile: (patch: Partial<Profile>) => void;
  setPrivacy: (patch: Partial<Profile["privacy"]>) => void;
  addLifeEvents: (events: LifeEvent[]) => void;
  resetProfile: () => void;

  // thoughts
  saveThought: (id: string) => void;
  removeThought: (id: string) => void;

  // connections
  discoverConnection: (c: PossibleConnection) => void;

  // letters
  sendLetter: (l: Letter) => void;
  receiveLetter: (id: string) => void;

  // thread map
  addNode: (n: ThreadNode) => void;
  addEdge: (e: ThreadEdge) => void;
  revealNode: (id: string) => void;

  // badges & notifications
  awardBadge: (id: string) => void;
  pushNotification: (n: Omit<NotificationItem, "id" | "createdAt" | "read">) => void;
  markRead: (id: string) => void;
  markAllRead: () => void;

  // archive
  addToArchive: (cat: ArchiveCategory, id: string) => void;

  // unsent
  addUnsent: (text: string) => void;
  removeUnsent: (id: string) => void;

  // daily
  rollDailyThread: (date: string, thoughtId: string) => void;
}

export const useStore = create<AppState>()(
  persist(
    (set, get) => ({
      hydrated: false,
      authed: false,
      profile: null,
      savedThoughts: [],
      discoveredConnections: [],
      sentLetters: [],
      receivedLetterIds: [],
      unsentThoughts: [],
      threadNodes: MAP_SEED_NODES,
      threadEdges: MAP_SEED_EDGES,
      notifications: SEED_NOTIFICATIONS,
      badges: [],
      archive: {
        "almost-met": [],
        thoughts: [],
        letters: [],
        coincidences: [],
        mysteries: [],
        similarities: [],
      },
      lastCoincidenceCheck: "",
      dailyThreadDate: null,
      dailyThoughtId: null,

      setHydrated: () => set({ hydrated: true }),

      completeOnboarding: (answers, quoteIds) => {
        const selectedQuotes = QUOTES.filter((q) => quoteIds.includes(q.id));
        const sig = generateSignature({
          answers,
          selectedQuotes: selectedQuotes.map((q) => ({ text: q.text, tags: q.tags })),
          savedThoughtIds: [],
        });
        const anon = "Stranger " + Math.floor(10 + Math.random() * 89);
        const profile: Profile = {
          id: uid("u"),
          displayName: anon,
          createdAt: new Date().toISOString(),
          answers,
          selectedQuoteIds: quoteIds,
          savedThoughtIds: [],
          summary: sig.summary,
          interests: sig.interests,
          themes: sig.themes as Theme[],
          conversationThemes: sig.conversationThemes,
          curiosityProfile: sig.curiosityProfile,
          connectionStyle: sig.connectionStyle,
          lifeEvents: [],
          badges: [],
          privacy: {
            revealIdentity: false,
            revealLocation: false,
            revealTimeline: false,
            allowLetters: true,
            allowDiscovery: true,
          },
        };
        set({ authed: true, profile });
      },

      updateProfile: (patch) =>
        set((s) => ({ profile: s.profile ? { ...s.profile, ...patch } : s.profile })),

      setPrivacy: (patch) =>
        set((s) => ({
          profile: s.profile
            ? { ...s.profile, privacy: { ...s.profile.privacy, ...patch } }
            : s.profile,
        })),

      addLifeEvents: (events) =>
        set((s) => ({
          profile: s.profile
            ? { ...s.profile, lifeEvents: [...s.profile.lifeEvents, ...events] }
            : s.profile,
        })),

      resetProfile: () =>
        set({
          authed: false,
          profile: null,
          savedThoughts: [],
          discoveredConnections: [],
          sentLetters: [],
          receivedLetterIds: [],
          unsentThoughts: [],
          notifications: [],
          lastCoincidenceCheck: "",
          threadNodes: MAP_SEED_NODES,
          threadEdges: MAP_SEED_EDGES,
          badges: [],
          archive: {
            "almost-met": [],
            thoughts: [],
            letters: [],
            coincidences: [],
            mysteries: [],
            similarities: [],
          },
          dailyThreadDate: null,
          dailyThoughtId: null,
        }),

      saveThought: (id) =>
        set((s) => {
          if (s.savedThoughts.includes(id)) return s;
          const next = { ...s, savedThoughts: [...s.savedThoughts, id] };
          next.profile = s.profile
            ? { ...s.profile, savedThoughtIds: [...s.profile.savedThoughtIds, id] }
            : s.profile;
          if (!next.badges.includes("b1")) next.badges = [...next.badges, "b1"];
          next.archive = addTo(next.archive, "thoughts", id);
          const quote=QUOTES.find(q=>q.id===id);
          if(quote){const node=artifactNode('saved-'+id,'quote',quote.text,s.threadNodes.length);next.threadNodes=[...s.threadNodes,node];next.threadEdges=[...s.threadEdges,{from:'u',to:node.id,strength:1,reason:'A thought you chose to save'}]}
          if(next.savedThoughts.length>=5&&!next.badges.includes('b8'))next.badges=[...next.badges,'b8'];
          return next;
        }),

      removeThought: (id) =>
        set((s) => ({
          savedThoughts: s.savedThoughts.filter((x) => x !== id),
          profile: s.profile
            ? {
                ...s.profile,
                savedThoughtIds: s.profile.savedThoughtIds.filter((x) => x !== id),
              }
            : s.profile,
        })),

      discoverConnection: (c) =>
        set((s) => {
          if (s.discoveredConnections.some((x) => x.id === c.id)) return s;
          const next: Partial<AppState> = {
            discoveredConnections: [c, ...s.discoveredConnections],
          };
          next.archive = addTo(s.archive, "almost-met", c.id);
          const node=artifactNode('connection-'+c.id,'person',c.anonName,s.threadNodes.length,'Fictional sample profile · '+c.explanation);
          next.threadNodes=[...s.threadNodes,node];next.threadEdges=[...s.threadEdges,{from:'u',to:node.id,strength:0,reason:c.explanation}];
          return { ...s, ...next } as AppState;
        }),

      sendLetter: (l) =>
        set((s) => {
          const next: Partial<AppState> = { sentLetters: [l, ...s.sentLetters] };
          if (!s.badges.includes("b4")) next.badges = [...s.badges, "b4"];
          next.archive = addTo(s.archive, "letters", l.id);
          const node=artifactNode('letter-'+l.id,'letter',l.title,s.threadNodes.length,'Your private local outbox artifact; not delivered.');
          node.privateInfo=true;next.threadNodes=[...s.threadNodes,node];next.threadEdges=[...s.threadEdges,{from:'u',to:node.id,strength:1,reason:'A letter you wrote and kept privately'}];
          return { ...s, ...next } as AppState;
        }),

      receiveLetter: (id) =>
        set((s) => {
          if (s.receivedLetterIds.includes(id)) return s;
          const next: Partial<AppState> = {
            receivedLetterIds: [...s.receivedLetterIds, id],
          };
          next.archive = addTo(s.archive, "letters", id);
          const l=LETTERS.find(l=>l.id===id);
          if(l){const node=artifactNode('letter-'+id,'letter',l.title,s.threadNodes.length,'Editorial sample letter you opened.');next.threadNodes=[...s.threadNodes,node];next.threadEdges=[...s.threadEdges,{from:'u',to:node.id,strength:1,reason:'An editorial letter you chose to open'}]}
          return { ...s, ...next } as AppState;
        }),

      addNode: (n) =>
        set((s) => {
          if (s.threadNodes.some((x) => x.id === n.id)) return s;
          const next: Partial<AppState> = { threadNodes: [...s.threadNodes, n] };
          if (s.threadNodes.length + 1 >= 10 && !s.badges.includes("b7"))
            next.badges = [...s.badges, "b7"];
          return { ...s, ...next } as AppState;
        }),

      addEdge: (e) =>
        set((s) => {
          if (s.threadEdges.some((x) => x.from === e.from && x.to === e.to)) return s;
          return { threadEdges: [...s.threadEdges, e] };
        }),

      revealNode: (id) =>
        set((s) => ({
          threadNodes: s.threadNodes.map((n) =>
            n.id === id ? { ...n, discovered: true } : n
          ),
        })),

      awardBadge: (id) =>
        set((s) =>
          s.badges.includes(id) ? s : { badges: [...s.badges, id] }
        ),

      pushNotification: (n) =>
        set((s) => ({
          notifications: [
            {
              ...n,
              id: uid("n"),
              createdAt: new Date().toISOString(),
              read: false,
            },
            ...s.notifications,
          ],
        })),

      markRead: (id) =>
        set((s) => ({
          notifications: s.notifications.map((n) =>
            n.id === id ? { ...n, read: true } : n
          ),
        })),

      markAllRead: () =>
        set((s) => ({
          notifications: s.notifications.map((n) => ({ ...n, read: true })),
        })),

      addToArchive: (cat, id) =>
        set((s) => ({ archive: addTo(s.archive, cat, id) })),

      addUnsent: (text) =>
        set((s) => ({
          unsentThoughts: [
            { id: uid("u"), text, createdAt: new Date().toISOString() },
            ...s.unsentThoughts,
          ],
        })),

      removeUnsent: (id) =>
        set((s) => ({
          unsentThoughts: s.unsentThoughts.filter((x) => x.id !== id),
        })),

      rollDailyThread: (date, thoughtId) =>
        set({ dailyThreadDate: date, dailyThoughtId: thoughtId }),
    }),
    {
      name: "red-string-theory",
      version: 1,
      storage: createJSONStorage(() =>
        typeof window !== "undefined" ? localStorage : noopStorage
      ),
      partialize: (s) => ({
        authed: s.authed,
        profile: s.profile,
        savedThoughts: s.savedThoughts,
        discoveredConnections: s.discoveredConnections,
        sentLetters: s.sentLetters,
        receivedLetterIds: s.receivedLetterIds,
        unsentThoughts: s.unsentThoughts,
        threadNodes: s.threadNodes,
        threadEdges: s.threadEdges,
        notifications: s.notifications,
        badges: s.badges,
        archive: s.archive,
        dailyThreadDate: s.dailyThreadDate,
        dailyThoughtId: s.dailyThoughtId,
      }),
      onRehydrateStorage: () => (state) => {
        state?.setHydrated();
      },
    }
  )
);

function addTo(
  archive: Record<ArchiveCategory, string[]>,
  cat: ArchiveCategory,
  id: string
): Record<ArchiveCategory, string[]> {
  if (archive[cat].includes(id)) return archive;
  return { ...archive, [cat]: [...archive[cat], id] };
}

// Hydration helper for client components.
export function useHydrated(): boolean {
  return useStore((s) => s.hydrated);
}

function artifactNode(id:string,kind:ThreadNode['kind'],label:string,index:number,sublabel?:string):ThreadNode {const angle=index*2.39996;return {id,kind,label,sublabel,x:.5+Math.cos(angle)*(.20+index%3*.06),y:.5+Math.sin(angle)*(.22+index%2*.09),discovered:true}}
