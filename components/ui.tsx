"use client";

import { motion } from "framer-motion";
import type { ReactNode } from "react";
import { useMotionPref } from "./ThreadProvider";

export function SectionHeading({
  eyebrow,
  title,
  subtitle,
  action,
  dark = false,
}: {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  action?: ReactNode;
  dark?: boolean;
}) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        {eyebrow && <span className="eyelet">{eyebrow}</span>}
        <h2
          className={`mt-2 font-display text-3xl leading-tight sm:text-4xl ${
            dark ? "text-blush" : "text-burgundy"
          }`}
        >
          {title}
        </h2>
        {subtitle && (
          <p className={`mt-2 max-w-xl text-sm ${dark ? "text-blush/70" : "text-burgundy/60"}`}>
            {subtitle}
          </p>
        )}
      </div>
      {action}
    </div>
  );
}

export function Pill({
  children,
  tone = "crimson",
}: {
  children: ReactNode;
  tone?: "crimson" | "blush" | "burgundy" | "ghost";
}) {
  const tones = {
    crimson: "bg-crimson/10 text-crimson",
    blush: "bg-blush text-burgundy",
    burgundy: "bg-burgundy/10 text-burgundy",
    ghost: "bg-transparent border border-crimson/15 text-burgundy/70",
  };
  return (
    <span
      className={`inline-flex items-center rounded-full px-3 py-1 text-[11px] font-medium uppercase tracking-wider ${tones[tone]}`}
    >
      {children}
    </span>
  );
}

export function EmptyState({
  icon: Icon,
  title,
  body,
  action,
}: {
  icon: React.ComponentType<{ size?: string | number; className?: string }>;
  title: string;
  body?: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center rounded-3xl border border-dashed border-crimson/20 bg-paper/60 p-10 text-center">
      <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-crimson/10 text-crimson">
        <Icon size={22} />
      </span>
      <h3 className="mt-4 font-display text-xl text-burgundy">{title}</h3>
      {body && <p className="mt-2 max-w-sm text-sm text-burgundy/60">{body}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function ProgressDots({ total, current }: { total: number; current: number }) {
  return (
    <div className="flex items-center gap-2">
      {Array.from({ length: total }).map((_, i) => (
        <span
          key={i}
          className={`h-1.5 rounded-full transition-all ${
            i === current ? "w-6 bg-crimson" : i < current ? "w-3 bg-crimson/50" : "w-3 bg-crimson/15"
          }`}
        />
      ))}
    </div>
  );
}

export function FadeIn({
  children,
  delay = 0,
  className = "",
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
}) {
  const { reduced } = useMotionPref();
  return (
    <motion.div
      className={className}
      initial={reduced ? false : { opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}
