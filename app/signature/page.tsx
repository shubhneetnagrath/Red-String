"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { ArrowRight, Compass, PenLine } from "lucide-react";
import { useStore, useHydrated } from "@/lib/store";
import { QUOTES, BADGES } from "@/lib/seed";
import { ThreadField } from "@/components/ThreadField";
import { ThreadButton } from "@/components/ThreadButton";
import { ThreadBadge } from "@/components/ThreadBadge";
import { Pill, SectionHeading, FadeIn } from "@/components/ui";
import { themeLabel } from "@/lib/ai";
import { Skeleton } from "@/components/Skeleton";

export default function SignaturePage() {
  const router = useRouter();
  const hydrated = useHydrated();
  const profile = useStore((s) => s.profile);
  const authed = useStore((s) => s.authed);

  useEffect(() => {
    if (hydrated && !authed) router.replace("/onboarding");
  }, [hydrated, authed, router]);

  if (!hydrated) return <SigSkeleton />;
  if (!profile) return null;

  const earned = new Set(useStore.getState().badges);
  const selectedQuotes = QUOTES.filter((q) => profile.selectedQuoteIds.includes(q.id));

  return (
    <div className="relative min-h-screen overflow-hidden bg-cream">
      <ThreadField count={6} className="z-0 opacity-60" intensity={0.6} />
      <div className="pointer-events-none absolute inset-0 z-0 bg-thread-gradient" />

      <div className="relative z-10 mx-auto max-w-4xl px-6 py-12">
        <FadeIn>
          <span className="eyelet">Your thread signature</span>
          <h1 className="mt-3 font-display text-5xl text-ink sm:text-6xl">
            {profile.displayName}
          </h1>
          <p className="mt-2 text-sm text-burgundy/55">
            Generated interpretation, not a diagnosis. Woven from {Object.keys(profile.answers).length} answers and{" "}
            {profile.selectedQuoteIds.length} resonant thoughts.
          </p>
        </FadeIn>

        <FadeIn delay={0.1}>
          <div className="mt-8 rounded-3xl border border-crimson/10 bg-paper p-8 shadow-thread">
            <p className="serif-quote text-2xl leading-relaxed text-ink sm:text-3xl">
              {profile.summary}
            </p>
          </div>
        </FadeIn>

        <div className="mt-6 grid gap-5 md:grid-cols-2">
          <AttrCard title="Curiosity Profile" icon={Compass}>
            <p className="text-burgundy/75">{profile.curiosityProfile}</p>
          </AttrCard>
          <AttrCard title="Connection Style">
            <p className="text-burgundy/75">{profile.connectionStyle}</p>
          </AttrCard>
        </div>

        <FadeIn delay={0.15}>
          <div className="mt-6 rounded-3xl border border-crimson/10 bg-paper p-6 shadow-thread">
            <SectionHeading eyebrow="Your threads" title="Interests & themes" />
            <div className="flex flex-wrap gap-2">
              {profile.interests.map((i) => (
                <Pill key={i} tone="crimson">
                  {i}
                </Pill>
              ))}
              {profile.themes.map((t) => (
                <Pill key={t} tone="burgundy">
                  {themeLabel(t)}
                </Pill>
              ))}
            </div>
            <div className="mt-6">
              <p className="eyelet">Preferred conversation themes</p>
              <ul className="mt-3 space-y-2">
                {profile.conversationThemes.map((c) => (
                  <li key={c} className="flex items-start gap-2 text-burgundy/75">
                    <span className="mt-2 h-1.5 w-1.5 flex-none rounded-full bg-crimson" />
                    {c}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </FadeIn>

        {selectedQuotes.length > 0 && (
          <FadeIn delay={0.2}>
            <div className="mt-6">
              <SectionHeading eyebrow="Resonant thoughts" title="What you chose" />
              <div className="grid gap-3 sm:grid-cols-2">
                {selectedQuotes.map((q, i) => (
                  <div
                    key={q.id}
                    className="rounded-3xl border border-crimson/10 bg-blush-soft/40 p-5"
                  >
                    <p className="serif-quote text-lg text-ink">“{q.text}”</p>
                  </div>
                ))}
              </div>
            </div>
          </FadeIn>
        )}

        <FadeIn delay={0.25}>
          <div className="mt-8 rounded-3xl border border-crimson/10 bg-paper p-6 shadow-thread">
            <SectionHeading
              eyebrow="Collectible"
              title="Thread badges"
              action={
                <Link href="/profile" className="text-sm text-crimson hover:underline">
                  Edit answers
                </Link>
              }
            />
            <div className="flex flex-wrap gap-5">
              {BADGES.slice(0, 6).map((b) => (
                <ThreadBadge key={b.id} badge={b} earned={earned.has(b.id)} />
              ))}
            </div>
          </div>
        </FadeIn>

        <FadeIn delay={0.3}>
          <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
            <Link href="/threadboard">
              <ThreadButton variant="primary" className="px-7 py-3 text-base">
                Enter the Threadboard <ArrowRight size={17} />
              </ThreadButton>
            </Link>
            <Link href="/profile">
              <ThreadButton variant="outline" className="px-7 py-3 text-base">
                <PenLine size={16} /> Refine your thread
              </ThreadButton>
            </Link>
          </div>
        </FadeIn>
      </div>
    </div>
  );
}

function AttrCard({
  title,
  icon: Icon,
  children,
}: {
  title: string;
  icon?: React.ComponentType<{ size?: string | number; className?: string }>;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-3xl border border-crimson/10 bg-paper p-6 shadow-thread">
      <div className="mb-2 flex items-center gap-2">
        {Icon && <Icon size={16} className="text-crimson" />}
        <span className="eyelet">{title}</span>
      </div>
      <div className="font-serif text-lg text-ink">{children}</div>
    </div>
  );
}

function SigSkeleton() {
  return (
    <div className="mx-auto max-w-4xl px-6 py-12">
      <Skeleton className="h-8 w-40" />
      <Skeleton className="mt-4 h-16 w-72" />
      <Skeleton className="mt-8 h-40 w-full rounded-3xl" />
      <Skeleton className="mt-6 h-32 w-full rounded-3xl" />
    </div>
  );
}
