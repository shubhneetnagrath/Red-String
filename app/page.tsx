"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowRight,
  Compass,
  Mail,
  Map as MapIcon,
  Network,
  Sparkles,
  SkipForward,
} from "lucide-react";
import { ThreadField } from "@/components/ThreadField";
import { ThreadButton } from "@/components/ThreadButton";
import { Logo } from "@/components/Logo";
import { useStore, useHydrated } from "@/lib/store";
import { Wordmark } from "@/components/Logo";

const FEATURES = [
  {
    href: "/paths-crossed",
    icon: Compass,
    title: "Paths Crossed",
    blurb: "Discover the places and moments you may have already shared with a stranger.",
  },
  {
    href: "/letters",
    icon: Mail,
    title: "To Whomever Finds This",
    blurb: "Find a letter that feels written for you. Leave your own words in a private local outbox.",
  },
  {
    href: "/map-game",
    icon: MapIcon,
    title: "Two Halves of a Map",
    blurb: "A shared mystery you can only solve together — one thread, two strangers.",
  },
  {
    href: "/coincidence",
    icon: Sparkles,
    title: "The Coincidence Engine",
    blurb: "An AI that finds the quiet echoes between two different people's thoughts.",
  },
  {
    href: "/thread-map",
    icon: Network,
    title: "The Thread Map",
    blurb: "A living network of everyone and everything you have discovered.",
  },
  {
    href: "/daily",
    icon: Sparkles,
    title: "The Daily Thread",
    blurb: "One meaningful discovery, drawn for you each day. Never an infinite scroll.",
  },
];

export default function LandingPage() {
  const [intro, setIntro] = useState(true);
  const hydrated = useHydrated();
  const authed = useStore((s) => s.authed);

  useEffect(() => {
    if(window.matchMedia("(prefers-reduced-motion: reduce)").matches){setIntro(false);return;}
    if (sessionStorage.getItem("rst-intro-seen")) {setIntro(false);return;}
    sessionStorage.setItem("rst-intro-seen","1");
    const t = setTimeout(() => setIntro(false), 3400);
    return () => clearTimeout(t);
  }, []);

  return (
    <div className="relative min-h-screen overflow-hidden bg-cream">
      <ThreadField count={8} className="z-0 opacity-90" />
      <div className="pointer-events-none absolute inset-0 z-0 bg-thread-gradient" />

      <AnimatePresence>{intro && <IntroOverlay onSkip={() => setIntro(false)} />}</AnimatePresence>

      {/* Top bar on landing (minimal) */}
      <div className="relative z-10 mx-auto flex max-w-7xl items-center justify-between px-6 py-6">
        <Link href="/" className="flex items-center gap-2.5">
          <Logo size={26} animate={false} />
          <Wordmark className="text-[17px]" />
        </Link>
        <Link
          href={authed ? "/threadboard" : "/auth"}
          className="text-sm font-medium text-burgundy/70 hover:text-crimson"
        >
          {authed ? "Your Threadboard" : "Enter"}
        </Link>
      </div>

      {/* An editorial cover, not a social feed. */}
      <section className="relative z-10 mx-auto grid max-w-6xl items-center gap-4 px-6 pb-12 pt-12 lg:grid-cols-[1.05fr_.95fr] lg:pb-16 lg:pt-16">
        <motion.div initial={{opacity:0,y:16}} animate={{opacity:intro?0:1,y:intro?16:0}} transition={{duration:.7}}>
          <span className="eyelet !text-[9px]">A little less scrolling. A little more serendipity.</span>
          <h1 className="mt-7 font-display text-[48px] leading-[1.12] tracking-[-.045em] text-burgundy sm:text-[66px] lg:text-[76px]">Some strangers<br/>were always<br/><em className="text-crimson">meant to meet.</em></h1>
          <p className="mt-7 max-w-[390px] text-sm leading-7 text-burgundy/65">Maybe you shared a city. A passing thought. A moment you didn’t know someone else remembered.</p>
          <p className="mt-3 max-w-[370px] font-serif text-xl italic text-burgundy/80">Follow the thread. See where it takes you.</p>
          <Link href={authed?'/threadboard':'/onboarding'} className="mt-8 inline-block"><ThreadButton className="!px-7 !py-3.5">{authed?'Return to your Threadboard':'Discover Your Connections'} <ArrowRight size={16}/></ThreadButton></Link>
          <p className="mt-5 text-[10px] tracking-wide text-burgundy/45">No feeds. No followers. Just meaningful possibilities.</p>
        </motion.div>
        <motion.div className="relative mx-auto w-full max-w-lg" initial={{opacity:0}} animate={{opacity:intro?0:1}} transition={{duration:1,delay:.3}}>
          <svg viewBox="0 0 540 530" role="img" aria-label="A red thread loops between two strangers, forming a delicate knot" className="w-full">
            <defs><radialGradient id="cover-glow"><stop stopColor="#F5D8E0" stopOpacity=".75"/><stop offset="1" stopColor="#F5D8E0" stopOpacity="0"/></radialGradient><filter id="rope-shadow" x="-50%" y="-50%" width="200%" height="200%"><feDropShadow dx="2" dy="5" stdDeviation="3" floodColor="#74152D" floodOpacity=".13"/></filter></defs>
            <circle cx="270" cy="265" r="245" fill="url(#cover-glow)"/>
            <circle cx="270" cy="265" r="185" stroke="#B51F3A" strokeOpacity=".07" fill="none"/>
            <circle cx="270" cy="265" r="227" stroke="#B51F3A" strokeOpacity=".05" fill="none"/>
            <path d="M30 460C60 360 166 428 197 336C237 218 93 132 157 98C232 58 420 180 358 263C316 318 190 264 210 195C230 127 369 184 340 297C312 408 174 343 237 262C291 194 430 270 402 365C383 430 430 454 519 412" stroke="#B51F3A" strokeWidth="3.8" strokeLinecap="round" fill="none" filter="url(#rope-shadow)" className="draw-thread"/>
            <path d="M30 458C60 358 166 426 197 334C237 216 93 130 157 96C232 56 420 178 358 261C316 316 190 262 210 193C230 125 369 182 340 295C312 406 174 341 237 260C291 192 430 268 402 363C383 428 430 452 519 410" stroke="#E7A1AD" strokeWidth=".9" strokeLinecap="round" fill="none"/>
            <g transform="translate(88 355) rotate(-8)"><rect width="115" height="65" rx="3" fill="#FFFDFC" stroke="#E1CDD0"/><circle cx="57" cy="10" r="3" fill="#B51F3A"/><text x="57" y="37" textAnchor="middle" fontFamily="Georgia" fontSize="19" fontStyle="italic" fill="#74152D">you, here.</text><text x="57" y="53" textAnchor="middle" fontSize="6" letterSpacing="2" fill="#B88790">ONE END OF THE STORY</text></g>
            <g transform="translate(332 100) rotate(9)"><rect width="133" height="78" rx="3" fill="#FFFDFC" stroke="#E1CDD0"/><circle cx="66" cy="10" r="3" fill="#B51F3A"/><text x="66" y="40" textAnchor="middle" fontFamily="Georgia" fontSize="18" fontStyle="italic" fill="#74152D">someone, there.</text><text x="66" y="59" textAnchor="middle" fontSize="6" letterSpacing="2" fill="#B88790">THE OTHER END, WAITING</text></g>
            <text x="278" y="487" textAnchor="middle" fontSize="7" letterSpacing="3" fill="#A37B83">NOT DESTINY. A POSSIBILITY.</text>
          </svg>
          <span className="absolute left-0 top-6 text-[9px] uppercase tracking-[.2em] text-burgundy/35">Fig. 01 — The invisible thread</span>
        </motion.div>
      </section>

      {/* Features */}
      <section className="relative z-10 mx-auto max-w-6xl px-6 pb-24 pt-10">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: intro ? 0 : 1 }}
          transition={{ delay: 0.3, duration: 0.8 }}
          className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
        >
          {FEATURES.map((f, i) => (
            <FeatureCard key={f.href} {...f} index={i} />
          ))}
        </motion.div>

        <div className="mx-auto mt-20 max-w-2xl text-center">
          <div className="thread-rule mb-8" />
          <p className="font-serif text-xl italic text-burgundy/75">
            “The thread was never about destiny. It was about paying attention to
            the people you almost met.”
          </p>
          <Link href="/onboarding" className="mt-8 inline-block">
            <span className="text-sm font-medium text-crimson underline-offset-4 hover:underline">
              Begin your thread signature →
            </span>
          </Link>
        </div>
      </section>
    </div>
  );
}

function IntroOverlay({ onSkip }: { onSkip: () => void }) {
  return (
    <motion.div
      className="fixed inset-0 z-[70] flex flex-col items-center justify-center bg-cream"
      exit={{ opacity: 0, transition: { duration: 0.8, ease: "easeInOut" } }}
    >
      <ThreadField count={5} className="opacity-50" intensity={0.6} />
      <button
        onClick={onSkip}
        className="absolute right-6 top-6 flex items-center gap-1.5 rounded-full border border-crimson/15 px-3 py-1.5 text-xs font-medium text-burgundy/70 hover:bg-crimson/5 hover:text-crimson"
      >
        <SkipForward size={13} /> Skip
      </button>

      <div className="relative flex flex-col items-center">
        <svg viewBox="0 0 1000 360" className="h-44 w-[80vw] max-w-2xl">
          <motion.path strokeDasharray="1000"
            d="M 20 180 C 250 40, 430 40, 500 180 C 570 320, 750 320, 980 180"
            stroke="#B51F3A"
            strokeWidth="2"
            strokeLinecap="round"
            fill="none"
            initial={{ strokeDashoffset: 1000 }}
            animate={{ strokeDashoffset: 0 }}
            transition={{ duration: 2.4, ease: [0.22, 1, 0.36, 1] }}
          />
          {/* knot */}
          <motion.g
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 1.9, type: "spring", stiffness: 220, damping: 16 }}
            style={{ transformOrigin: "500px 180px" }}
          >
            <circle cx="500" cy="180" r="22" stroke="#74152D" strokeWidth="2" fill="none" />
            <circle cx="500" cy="180" r="11" stroke="#B51F3A" strokeWidth="2" fill="none" />
            <circle cx="500" cy="180" r="3.5" fill="#B51F3A" />
          </motion.g>
        </svg>

        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 2.6, duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
          className="text-center"
        >
          <h1 className="font-display text-4xl tracking-tight text-ink sm:text-6xl">
            Red String <span className="italic text-crimson">Theory</span>
          </h1>
          <p className="mx-auto mt-4 max-w-md font-serif text-xl italic text-burgundy/80">
            Some strangers were always meant to meet.
          </p>
        </motion.div>
      </div>
    </motion.div>
  );
}

function FeatureCard({
  href,
  icon: Icon,
  title,
  blurb,
  index,
}: {
  href: string;
  icon: React.ComponentType<{ size?: string | number; className?: string }>;
  title: string;
  blurb: string;
  index: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.6, delay: index * 0.05 }}
      whileHover={{ y: -4 }}
    >
      <Link
        href={href}
        className="group block h-full rounded-3xl border border-crimson/10 bg-paper p-6 transition-colors hover:border-crimson/30"
      >
        <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-crimson/10 text-crimson transition-colors group-hover:bg-crimson group-hover:text-white">
          <Icon size={20} />
        </span>
        <h3 className="mt-4 font-display text-xl text-burgundy">{title}</h3>
        <p className="mt-2 text-sm leading-relaxed text-burgundy/65">{blurb}</p>
      </Link>
    </motion.div>
  );
}
