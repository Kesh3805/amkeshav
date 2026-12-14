"use client";

import { motion, useMotionValue, useSpring, useTransform, type MotionValue } from "motion/react";
import { useRef } from "react";
import { useMotionOK } from "./useMotionOK";
import s from "./kit.module.css";

/*
  A floating dock of the homepage's sections. Items swell as the pointer passes over them, as on a desktop dock.
  After Motion Primitives' Dock (MIT). On touch and with reduced motion the items keep their size.
*/
type Item = { href: string; label: string; glyph: string };

function DockItem({ item, mouseX, ok }: { item: Item; mouseX: MotionValue<number>; ok: boolean }) {
  const ref = useRef<HTMLAnchorElement>(null);
  const dist = useTransform(mouseX, (x) => {
    const r = ref.current?.getBoundingClientRect();
    return r ? x - (r.left + r.width / 2) : Infinity;
  });
  const size = useSpring(useTransform(dist, [-140, 0, 140], [44, ok ? 66 : 44, 44]), { stiffness: 260, damping: 18, mass: 0.2 });
  return (
    <motion.a ref={ref} href={item.href} className={s.dockItem} style={{ width: size, height: size }}>
      <span aria-hidden="true" className={s.dockGlyph}>
        {item.glyph}
      </span>
      <span className={s.dockLabel}>{item.label}</span>
    </motion.a>
  );
}

export function Dock({ items }: { items: Item[] }) {
  const ok = useMotionOK();
  const mouseX = useMotionValue(Infinity);
  return (
    <nav aria-label="On this page" className={s.dockWrap}>
      <motion.div
        className={s.dock}
        onPointerMove={(e) => e.pointerType === "mouse" && mouseX.set(e.clientX)}
        onPointerLeave={() => mouseX.set(Infinity)}
      >
        {items.map((it) => (
          <DockItem key={it.href} item={it} mouseX={mouseX} ok={ok} />
        ))}
      </motion.div>
    </nav>
  );
}
