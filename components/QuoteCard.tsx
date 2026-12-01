"use client";

import { motion } from "framer-motion";
import { Bookmark, Check } from "lucide-react";
import { themeLabel } from "@/lib/ai";
import { useMotionPref } from "./ThreadProvider";
import type { Quote } from "@/lib/types";

export function QuoteCard({
  quote,
  selected = false,
  saved = false,
  onToggle,
  onSave,
  index = 0,
  compact = false,
}: {
  quote: Quote;
  selected?: boolean;
  saved?: boolean;
  onToggle?: () => void;
  onSave?: () => void;
  index?: number;
  compact?: boolean;
}) {
  const { reduced } = useMotionPref();
  return (
    <motion.div
      initial={reduced ? false : { opacity: 0, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ duration: 0.6, delay: index * 0.04, ease: [0.22, 1, 0.36, 1] }}
      whileHover={reduced ? undefined : { y: -4 }}
      role={onToggle ? "checkbox" : undefined}
      aria-checked={onToggle ? selected : undefined}
      tabIndex={onToggle ? 0 : undefined}
      onKeyDown={(e)=>{if(onToggle && e.currentTarget===e.target && (e.key==="Enter" || e.key===" ")){e.preventDefault();onToggle()}}}
      onClick={onToggle}
      className={`group relative cursor-pointer rounded-3xl border p-6 transition-colors ${
        selected
          ? "border-crimson/50 bg-blush-soft/60 shadow-glow"
          : "border-crimson/10 bg-paper hover:border-crimson/25"
      } ${compact ? "p-5" : ""}`}
    >
      {selected && (
        <span className="absolute right-4 top-4 flex h-7 w-7 items-center justify-center rounded-full bg-crimson text-white">
          <Check size={15} />
        </span>
      )}
      <p
        className={`serif-quote text-balance leading-snug text-ink ${
          compact ? "text-lg" : "text-xl"
        }`}
      >
        “{quote.text}”
      </p>
      {quote.attribution && (
        <p className="mt-3 text-xs uppercase tracking-[0.22em] text-burgundy/60">
          {quote.attribution}
        </p>
      )}
      <div className="mt-4 flex flex-wrap gap-1.5">
        {quote.tags.map((t) => (
          <span
            key={t}
            className="rounded-full bg-crimson/5 px-2.5 py-1 text-[10px] font-medium uppercase tracking-wider text-crimson"
          >
            {themeLabel(t)}
          </span>
        ))}
      </div>
      {onSave && (
        <button
          onClick={(e) => {
            e.stopPropagation();
            onSave();
          }}
          className="mt-4 inline-flex items-center gap-1.5 text-xs font-medium text-burgundy/70 hover:text-crimson"
        >
          <Bookmark size={13} className={saved ? "fill-crimson text-crimson" : ""} />
          {saved ? "Saved to your threads" : "Save this thought"}
        </button>
      )}
    </motion.div>
  );
}
