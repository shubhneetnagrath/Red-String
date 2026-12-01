"use client";

import { useEffect, useRef } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { threadPath } from "@/lib/thread-geom";

function mulberry32(seed: number) {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

interface ThreadSpec {
  a: { x: number; y: number };
  b: { x: number; y: number };
  bow: number;
  phase: number;
  amp: number;
  speed: number;
  opacity: number;
}

// Ambient field of red threads that breathe and lean toward the cursor.
export function ThreadField({
  count = 7,
  className = "",
  intensity = 1,
}: {
  count?: number;
  className?: string;
  intensity?: number;
}) {
  const svgRef = useRef<SVGSVGElement>(null);
  const pathRefs = useRef<SVGPathElement[]>([]);
  const reduced = useReducedMotion();

  useEffect(() => {
    const rng = mulberry32(2026 + count * 7);
    const specs: ThreadSpec[] = [];
    const pts = Array.from({ length: count + 2 }, () => ({
      x: 0.08 + rng() * 0.84,
      y: 0.08 + rng() * 0.84,
    }));
    for (let i = 0; i < count; i++) {
      const a = pts[i];
      const b = pts[(i + 1 + Math.floor(rng() * 2)) % pts.length];
      specs.push({
        a,
        b,
        bow: (rng() - 0.5) * 0.22,
        phase: rng() * Math.PI * 2,
        amp: 0.02 + rng() * 0.05,
        speed: 0.15 + rng() * 0.25,
        opacity: 0.06 + rng() * 0.12,
      });
    }

    const S = 1000;
    const mouse = { x: 0, y: 0, tx: 0, ty: 0 };

    const compute = (s: ThreadSpec, t: number) => {
      const sway = Math.sin(t * s.speed + s.phase) * s.amp;
      const mInf = 0.05 * intensity;
      const bow = s.bow + sway + (mouse.x * 0.04 + mouse.y * 0.03) * mInf * 10;
      return threadPath(
        { x: s.a.x * S, y: s.a.y * S },
        { x: s.b.x * S, y: s.b.y * S },
        bow * S
      );
    };

    const setPaths = (t: number) => {
      specs.forEach((s, i) => {
        const el = pathRefs.current[i];
        if (el) el.setAttribute("d", compute(s, t));
      });
    };

    // static render for reduced motion
    if (reduced) {
      setPaths(0);
      return;
    }

    let raf = 0;
    let start = performance.now();
    const loop = (now: number) => {
      const t = (now - start) / 1000;
      mouse.x += (mouse.tx - mouse.x) * 0.05;
      mouse.y += (mouse.ty - mouse.y) * 0.05;
      setPaths(t);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);

    const onMove = (e: PointerEvent) => {
      mouse.tx = (e.clientX / window.innerWidth) * 2 - 1;
      mouse.ty = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener("pointermove", onMove, { passive: true });

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
    };
  }, [count, intensity, reduced]);

  return (
    <svg
      ref={svgRef}
      className={className}
      viewBox="0 0 1000 1000"
      preserveAspectRatio="none"
      aria-hidden
      style={{ position: "absolute", inset: 0, width: "100%", height: "100%", pointerEvents: "none" }}
    >
      {Array.from({ length: count }).map((_, i) => (
        <path
          key={i}
          ref={(el) => {
            if (el) pathRefs.current[i] = el;
          }}
          fill="none"
          stroke="#B51F3A"
          strokeWidth={1.4}
          strokeLinecap="round"
          opacity={0.12}
        />
      ))}
    </svg>
  );
}
