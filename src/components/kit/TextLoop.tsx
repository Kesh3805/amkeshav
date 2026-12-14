"use client";

import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState } from "react";
import { useMotionOK } from "./useMotionOK";

/*
  Cycles through short phrases in one place, each sliding up and out of a blur. Screen readers get every phrase
  once; with reduced motion only the first is shown. After Motion Primitives' Text Loop (MIT).
*/
export function TextLoop({ items, interval = 2600, className }: { items: string[]; interval?: number; className?: string }) {
  const ok = useMotionOK();
  const [i, setI] = useState(0);
  useEffect(() => {
    if (!ok) return;
    const t = setInterval(() => setI((n) => (n + 1) % items.length), interval);
    return () => clearInterval(t);
  }, [ok, items.length, interval]);

  return (
    <span className={className} style={{ position: "relative", display: "inline-grid" }}>
      <span className="sr-only">{items.join(", ")}</span>
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={i}
          aria-hidden="true"
          style={{ gridArea: "1 / 1", display: "inline-block" }}
          initial={{ y: "70%", opacity: 0, filter: "blur(6px)" }}
          animate={{ y: 0, opacity: 1, filter: "blur(0px)" }}
          exit={{ y: "-70%", opacity: 0, filter: "blur(6px)" }}
          transition={{ type: "spring", stiffness: 260, damping: 26 }}
        >
          {items[i]}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}
