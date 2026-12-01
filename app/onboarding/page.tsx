"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, ArrowRight, Sparkles, RefreshCw } from "lucide-react";
import { requestAI } from "@/lib/client-ai";
import { ONBOARDING, QUOTES } from "@/lib/seed";
import { useStore, useHydrated } from "@/lib/store";
import { ThreadField } from "@/components/ThreadField";
import { ThreadButton } from "@/components/ThreadButton";
import { QuoteCard } from "@/components/QuoteCard";
import { ProgressDots } from "@/components/ui";
import { useMotionPref } from "@/components/ThreadProvider";

const CONTRASTS = [
  {
    a: "Some people feel familiar before you know their name.",
    b: "Not every coincidence is random.",
  },
  {
    a: "I keep the windows open in case a conversation wanders in.",
    b: "Comfort is a small, ordinary kind of magic.",
  },
  {
    a: "What if the person you needed was always one thread away?",
    b: "Memory is the only place I can still visit you.",
  },
];

function chunk<T>(arr: T[], n: number): T[][] {
  const out: T[][] = [];
  for (let i = 0; i < arr.length; i += n) out.push(arr.slice(i, i + n));
  return out;
}
const QUOTE_BATCHES = chunk(QUOTES, 6);

export default function OnboardingPage() {
  const router = useRouter();
  const hydrated = useHydrated();
  const complete = useStore((s) => s.completeOnboarding);
  const authed = useStore((s) => s.authed);
  const { reduced } = useMotionPref();

  const [step, setStep] = useState<"intro" | "questions" | "contrast" | "quotes">("intro");
  const [adult,setAdult] = useState(false);
  const [qIndex, setQIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [cIndex, setCIndex] = useState(0);
  const [contrasts, setContrasts] = useState<Record<number, "a" | "b">>({});
  const [selected, setSelected] = useState<string[]>([]);
  const [batch, setBatch] = useState(0);

  const totalSteps = ONBOARDING.length + CONTRASTS.length + 1;
  const currentStepNo =
    step === "intro"
      ? 0
      : step === "questions"
      ? qIndex + 1
      : step === "contrast"
      ? ONBOARDING.length + cIndex + 1
      : totalSteps;

  function choose(questionId: string, value: string) {
    setAnswers((a) => ({ ...a, [questionId]: value }));
    setTimeout(() => {
      if (qIndex < ONBOARDING.length - 1) setQIndex((i) => i + 1);
      else setStep("contrast");
    }, 260);
  }

  function chooseContrast(side: "a" | "b") {
    setContrasts((c) => ({ ...c, [cIndex]: side }));
    setTimeout(() => {
      if (cIndex < CONTRASTS.length - 1) setCIndex((i) => i + 1);
      else setStep("quotes");
    }, 240);
  }

  function toggleQuote(id: string) {
    setSelected((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));
  }

  async function finish(skip = false) {
    const resonances = Object.entries(contrasts).map(([i,side]) => CONTRASTS[Number(i)][side]);
    complete({...answers,resonances:resonances.join(" | ")}, skip ? [] : selected);
    router.push("/signature");
    const identity=useStore.getState().profile?.id;
    const result=await requestAI("signature",{answers,selectedThoughts:QUOTES.filter(q=>!skip&&selected.includes(q.id)).map(q=>q.text),notice:"Interpretation, not diagnosis"});
    if(result?.mode==="provider-generated"&&useStore.getState().profile?.id===identity)useStore.getState().updateProfile({summary:"AI-generated interpretation: "+result.text});
  }

  return (
    <div className="relative min-h-screen overflow-hidden bg-cream">
      <ThreadField count={6} className="z-0 opacity-70" intensity={0.7} />
      <div className="pointer-events-none absolute inset-0 z-0 bg-thread-gradient" />

      <div className="relative z-10 mx-auto max-w-4xl px-6 py-8">
        {step !== "intro" && (
          <div className="mb-8 flex items-center justify-between">
            <Link
              href="/"
              className="text-sm text-burgundy/60 hover:text-crimson"
            >
              Red String Theory
            </Link>
            <ProgressDots total={totalSteps} current={currentStepNo} />
          </div>
        )}

        <AnimatePresence mode="wait">
          {step === "intro" && (
            <motion.div
              key="intro"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex min-h-[70vh] flex-col items-center justify-center text-center"
            >
              <span className="eyelet">Find your thread</span>
              <h1 className="mt-4 max-w-2xl font-display text-5xl leading-tight text-ink sm:text-6xl">
                Before we show you anyone,
                <br />
                let&apos;s find <span className="italic text-crimson">your</span> thread.
              </h1>
              <p className="mt-5 max-w-md text-balance font-serif text-xl italic text-burgundy/75">
                No forms. No profiles to perform. Just a few questions, and some
                words that might feel familiar.
              </p>
              <label className="mt-7 flex max-w-md items-start gap-3 text-left text-xs leading-6 text-burgundy/65"><input type="checkbox" checked={adult} onChange={e=>setAdult(e.target.checked)} className="mt-1.5 accent-crimson"/>I am at least 18 and agree to respectful, anonymous discovery. Demo information stays in this browser.</label>
              <div className="mt-9">
                <ThreadButton
                  variant="primary"
                  className="px-7 py-3 text-base"
                  disabled={!adult}
                  onClick={() => setStep("questions")}
                >
                  Begin <ArrowRight size={17} />
                </ThreadButton>
              </div>
            </motion.div>
          )}

          {step === "questions" && (
            <StepWrap key={`q${qIndex}`}>
              <span className="eyelet">
                Question {qIndex + 1} of {ONBOARDING.length}
              </span>
              <h2 className="mt-3 max-w-2xl font-display text-4xl leading-tight text-burgundy">
                {ONBOARDING[qIndex].prompt}
              </h2>
              <p className="mt-2 text-sm text-burgundy/55">{ONBOARDING[qIndex].sub}</p>
              <div className="mt-8 grid gap-3 sm:grid-cols-2">
                {ONBOARDING[qIndex].options.map((opt, i) => (
                  <motion.button
                    key={opt.value}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.05 }}
                    whileHover={reduced ? undefined : { y: -3 }}
                    onClick={() => choose(ONBOARDING[qIndex].id, opt.value)}
                    className={`group flex items-center justify-between rounded-3xl border p-5 text-left transition-colors ${
                      answers[ONBOARDING[qIndex].id] === opt.value
                        ? "border-crimson/50 bg-blush-soft/60"
                        : "border-crimson/10 bg-paper hover:border-crimson/30"
                    }`}
                  >
                    <span className="font-serif text-lg text-ink">{opt.label}</span>
                    <ArrowRight
                      size={18}
                      className="text-burgundy/30 transition-transform group-hover:translate-x-1 group-hover:text-crimson"
                    />
                  </motion.button>
                ))}
              </div>
              {qIndex > 0 && (
                <button
                  onClick={() => setQIndex((i) => i - 1)}
                  className="mt-6 inline-flex items-center gap-1.5 text-sm text-burgundy/60 hover:text-crimson"
                >
                  <ArrowLeft size={15} /> Previous
                </button>
              )}
            </StepWrap>
          )}

          {step === "contrast" && (
            <StepWrap key={`c${cIndex}`}>
              <span className="eyelet">
                Resonance {cIndex + 1} of {CONTRASTS.length}
              </span>
              <h2 className="mt-3 font-display text-3xl text-burgundy">
                Which of these feels more like you?
              </h2>
              <div className="mt-8 grid gap-4 sm:grid-cols-2">
                {(["a", "b"] as const).map((side) => (
                  <motion.button
                    key={side}
                    whileHover={reduced ? undefined : { y: -3 }}
                    onClick={() => chooseContrast(side)}
                    className={`rounded-3xl border p-7 text-left transition-colors ${
                      contrasts[cIndex] === side
                        ? "border-crimson/50 bg-blush-soft/60"
                        : "border-crimson/10 bg-paper hover:border-crimson/30"
                    }`}
                  >
                    <p className="serif-quote text-2xl leading-snug text-ink">
                      “{CONTRASTS[cIndex][side]}”
                    </p>
                  </motion.button>
                ))}
              </div>
            </StepWrap>
          )}

          {step === "quotes" && (
            <StepWrap key="quotes">
              <span className="eyelet">The words that find you</span>
              <h2 className="mt-3 font-display text-3xl text-burgundy">
                Select the thoughts that resonate.
              </h2>
              <p className="mt-2 text-sm text-burgundy/55">
                There are no wrong choices. Pick the ones that feel like they were
                written for you.
              </p>
              <div className="mt-7 grid gap-4 sm:grid-cols-2">
                {QUOTE_BATCHES[batch].map((q, i) => (
                  <QuoteCard
                    key={q.id}
                    quote={q}
                    index={i}
                    selected={selected.includes(q.id)}
                    onToggle={() => toggleQuote(q.id)}
                  />
                ))}
              </div>
              <div className="mt-7 flex flex-wrap items-center justify-between gap-3">
                <button
                  onClick={() => setBatch((b) => (b + 1) % QUOTE_BATCHES.length)}
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-burgundy/70 hover:text-crimson"
                >
                  <RefreshCw size={14} /> Reveal another set
                </button>
                <div className="flex items-center gap-3">
                  <span className="text-sm text-burgundy/55">
                    {selected.length} selected
                  </span>
                  <ThreadButton
                    variant="outline"
                    onClick={() => {
                      finish(true);
                    }}
                  >
                    Skip this part
                  </ThreadButton>
                  <ThreadButton
                    variant="primary"
                    onClick={() => finish()}
                    disabled={selected.length === 0}
                  >
                    <Sparkles size={16} /> Weave my signature
                  </ThreadButton>
                </div>
              </div>
            </StepWrap>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

function StepWrap({ children }: { children: React.ReactNode }) {
  const { reduced } = useMotionPref();
  return (
    <motion.div
      initial={reduced ? { opacity: 0 } : { opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      exit={reduced ? { opacity: 0 } : { opacity: 0, y: -12 }}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}
