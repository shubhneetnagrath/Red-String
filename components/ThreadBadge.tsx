"use client";

import { motion } from "framer-motion";
import {
  Sparkle,
  Heart,
  MapPin,
  Mail,
  KeyRound,
  Waves,
  Network,
  BookMarked,
  Lock,
} from "lucide-react";
import type { Badge } from "@/lib/types";

const ICONS: Record<string, React.ComponentType<{ size?: string | number; className?: string }>> = {
  Sparkle,
  Heart,
  MapPin,
  Mail,
  KeyRound,
  Waves,
  Network,
  BookMarked,
};

export function ThreadBadge({
  badge,
  earned = false,
  size = "md",
}: {
  badge: Badge;
  earned?: boolean;
  size?: "sm" | "md";
}) {
  const Icon = ICONS[badge.icon] || Sparkle;
  const dims = size === "sm" ? "h-12 w-12" : "h-16 w-16";
  return (
    <motion.div
      whileHover={{ y: -3 }}
      className="flex flex-col items-center gap-2 text-center"
    >
      <div
        className={`relative flex ${dims} items-center justify-center rounded-2xl border transition-colors ${
          earned
            ? "border-crimson/40 bg-blush-soft text-crimson shadow-glow"
            : "border-crimson/10 bg-crimson/5 text-burgundy/30"
        }`}
      >
        {earned ? <Icon size={size === "sm" ? 18 : 24} /> : <Lock size={size === "sm" ? 16 : 20} />}
        {earned && (
          <span className="absolute -right-1 -top-1 h-3 w-3 rounded-full bg-crimson ring-2 ring-paper" />
        )}
      </div>
      <div className="max-w-[7rem]">
        <p className={`font-medium ${earned ? "text-burgundy" : "text-burgundy/40"} ${size === "sm" ? "text-[11px]" : "text-xs"}`}>
          {badge.name}
        </p>
        {size === "md" && (
          <p className="mt-0.5 text-[10px] leading-tight text-burgundy/50">
            {badge.description}
          </p>
        )}
      </div>
    </motion.div>
  );
}
