"use client";

import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";

/* Copies a value and says so in place for two seconds. The value is also on the page as text. */
export function CopyButton({ value, label, className }: { value: string; label: string; className?: string }) {
  const [done, setDone] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setDone(true);
      setTimeout(() => setDone(false), 2000);
    } catch {
      setDone(false);
    }
  };
  return (
    <button type="button" className={className} onClick={copy} aria-live="polite">
      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={done ? "done" : "idle"}
          initial={{ y: 8, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: -8, opacity: 0 }}
          transition={{ duration: 0.18 }}
          style={{ display: "inline-block" }}
        >
          {done ? "Copied" : label}
        </motion.span>
      </AnimatePresence>
    </button>
  );
}
