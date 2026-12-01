"use client";

import { motion, useReducedMotion } from "framer-motion";
import type { Pt } from "@/lib/thread-geom";
import { threadPath } from "@/lib/thread-geom";

// A single decorative red thread between two points that draws itself,
// then gently breathes.
export function ThreadLine({
  from,
  to,
  bow = 0,
  delay = 0,
  color = "#B51F3A",
  width = 1.6,
  opacity = 0.85,
  draw = true,
  className = "",
}: {
  from: Pt;
  to: Pt;
  bow?: number;
  delay?: number;
  color?: string;
  width?: number;
  opacity?: number;
  draw?: boolean;
  className?: string;
}) {
  const reduced=useReducedMotion();
  const shouldDraw=draw&&!reduced;
  const d = threadPath(from, to, bow);
  return (
    <motion.path strokeDasharray="1000"
      d={d}
      stroke={color}
      strokeWidth={width}
      strokeLinecap="round"
      fill="none"
      className={className}
      style={{ opacity }}
      initial={shouldDraw ? { strokeDashoffset: 1000 } : false}
      animate={shouldDraw ? { strokeDashoffset: 0 } : {}}
      transition={{
        strokeDashoffset: { duration: 1.2, delay, ease: [0.22, 1, 0.36, 1] },
      }}
    />
  );
}

// A small knot / node on a thread.
export function ThreadKnot({ x, y, r = 4, color = "#B51F3A", delay = 0 }: { x: number; y: number; r?: number; color?: string; delay?: number }) {
  const reduced=useReducedMotion();
  return (
    <motion.circle
      cx={x}
      cy={y}
      r={r}
      fill={color}
      initial={reduced?false:{ scale: 0 }}
      animate={{ scale: 1 }}
      transition={{ delay, type: "spring", stiffness: 300, damping: 18 }}
    />
  );
}
