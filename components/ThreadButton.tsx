"use client";

import { motion } from "framer-motion";
import { useMotionPref } from "./ThreadProvider";

type Variant = "primary" | "ghost" | "glass" | "outline" | "dark";

const styles: Record<Variant, string> = {
  primary:
    "bg-crimson text-white shadow-glow hover:bg-crimson-deep focus-visible:ring-crimson/50",
  dark: "bg-ink text-blush-soft hover:bg-ink-soft focus-visible:ring-white/30",
  ghost: "bg-transparent text-burgundy hover:bg-burgundy/5 focus-visible:ring-burgundy/30",
  glass:
    "glass text-burgundy hover:shadow-glass focus-visible:ring-crimson/40",
  outline:
    "border border-crimson/30 text-crimson hover:bg-crimson/5 focus-visible:ring-crimson/40",
};

export function ThreadButton({
  children,
  onClick,
  variant = "primary",
  className = "",
  type = "button",
  disabled = false,
  title,
}: {
  children: React.ReactNode;
  onClick?: () => void;
  variant?: Variant;
  className?: string;
  type?: "button" | "submit";
  disabled?: boolean;
  title?: string;
}) {
  const { reduced } = useMotionPref();
  return (
    <motion.button
      type={type}
      title={title}
      onClick={onClick}
      disabled={disabled}
      whileHover={reduced ? undefined : { y: -1 }}
      whileTap={reduced ? undefined : { scale: 0.97 }}
      transition={{ type: "spring", stiffness: 400, damping: 24 }}
      className={`inline-flex items-center justify-center gap-2 rounded-full px-5 py-2.5 text-sm font-medium tracking-wide transition-colors focus:outline-none focus-visible:ring-2 disabled:opacity-50 disabled:cursor-not-allowed ${styles[variant]} ${className}`}
    >
      {children}
    </motion.button>
  );
}
