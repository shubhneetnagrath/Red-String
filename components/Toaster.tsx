"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Check, Info, AlertTriangle } from "lucide-react";
import { useToast } from "@/lib/toast";

export function Toaster() {
  const toasts = useToast((s) => s.toasts);
  const remove = useToast((s) => s.remove);
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-6 z-[80] flex flex-col items-center gap-2 px-4">
      <AnimatePresence>
        {toasts.map((t) => (
          <motion.div
            key={t.id}
            layout
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.95 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            onClick={() => remove(t.id)}
            className={`pointer-events-auto flex max-w-sm items-center gap-2.5 rounded-full border px-4 py-2.5 text-sm shadow-thread backdrop-blur ${
              t.tone === "crimson"
                ? "border-crimson/30 bg-crimson text-white"
                : t.tone === "warn"
                ? "border-amber-300/50 bg-amber-50 text-amber-900"
                : "border-crimson/15 bg-paper text-burgundy"
            }`}
          >
            {t.tone === "success" && <Check size={15} className="text-crimson" />}
            {t.tone === "warn" && <AlertTriangle size={15} />}
            {t.tone === "default" && <Info size={15} className="text-crimson" />}
            {t.tone === "crimson" && <Check size={15} />}
            <span>{t.text}</span>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
