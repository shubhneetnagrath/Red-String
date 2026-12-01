"use client";

import { motion } from "framer-motion";
import { useMotionPref } from "./ThreadProvider";

// The brand mark: a knot of red thread forming an abstract "R".
export function Logo({ size = 28, animate = true }: { size?: number; animate?: boolean }) {
  const { reduced } = useMotionPref();
  const play = animate && !reduced;
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" fill="none" aria-hidden>
      <motion.path strokeDasharray="1000"
        d="M14 50 V16 q0 -8 8 -8 q8 0 8 8 V40 q0 6 -6 6 q-6 0 -6 -6"
        stroke="#B51F3A"
        strokeWidth="3.4"
        strokeLinecap="round"
        fill="none"
        initial={play ? { strokeDashoffset: 1000 } : false}
        animate={play ? { strokeDashoffset: 0 } : {}}
        transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
      />
      <motion.path strokeDasharray="1000"
        d="M34 50 V14 h12 q9 0 9 9 q0 6 -6 8 l8 19 h-12 l-7 -17 h-4"
        stroke="#74152D"
        strokeWidth="3.4"
        strokeLinecap="round"
        fill="none"
        initial={play ? { strokeDashoffset: 1000 } : false}
        animate={play ? { strokeDashoffset: 0 } : {}}
        transition={{ duration: 1.1, delay: 0.25, ease: [0.22, 1, 0.36, 1] }}
      />
      <motion.circle
        cx="44"
        cy="44"
        r="3"
        fill="#B51F3A"
        initial={play ? { scale: 0 } : false}
        animate={play ? { scale: 1 } : {}}
        transition={{ delay: 1.1, type: "spring", stiffness: 260, damping: 16 }}
      />
    </svg>
  );
}

export function Wordmark({ className = "" }: { className?: string }) {
  return (
    <span className={`font-display tracking-tight ${className}`}>
      Red String<span className="text-crimson"> Theory</span>
    </span>
  );
}
