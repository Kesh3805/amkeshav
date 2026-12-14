"use client";

import { motion, useMotionTemplate, useMotionValue, useSpring } from "motion/react";
import type { ReactNode } from "react";
import { useMotionOK } from "./useMotionOK";
import s from "./kit.module.css";

/*
  A bento card that answers the pointer: a soft spotlight follows it across the surface, a light runs round the
  border, and the card tilts a few degrees towards it. After Motion Primitives' Spotlight, Border Trail and Tilt
  (MIT), and Kokonut UI's widget cards, written for this site. Touch and reduced motion get a still card.
*/
export function Card({
  children,
  className = "",
  tone = "light",
  tilt = 4,
  id,
  labelledBy,
}: {
  children: ReactNode;
  className?: string;
  tone?: "light" | "night" | "hot";
  tilt?: number;
  id?: string;
  labelledBy?: string;
}) {
  const ok = useMotionOK();
  const mx = useMotionValue(-999);
  const my = useMotionValue(-999);
  const rx = useSpring(0, { stiffness: 180, damping: 20 });
  const ry = useSpring(0, { stiffness: 180, damping: 20 });
  const glow = useMotionTemplate`radial-gradient(420px circle at ${mx}px ${my}px, var(--spot), transparent 70%)`;

  const move = (e: React.PointerEvent<HTMLElement>) => {
    if (!ok || e.pointerType !== "mouse") return;
    const r = e.currentTarget.getBoundingClientRect();
    const px = e.clientX - r.left;
    const py = e.clientY - r.top;
    mx.set(px);
    my.set(py);
    ry.set(((px / r.width) * 2 - 1) * tilt);
    rx.set(-((py / r.height) * 2 - 1) * tilt);
  };
  const leave = () => {
    mx.set(-999);
    my.set(-999);
    rx.set(0);
    ry.set(0);
  };

  return (
    <motion.article
      id={id}
      aria-labelledby={labelledBy}
      className={`${s.card} ${className}`}
      data-tone={tone}
      onPointerMove={move}
      onPointerLeave={leave}
      style={{ rotateX: rx, rotateY: ry, transformPerspective: 1100 }}
    >
      <motion.span aria-hidden="true" className={s.spot} style={{ background: glow }} />
      <span aria-hidden="true" className={s.trail} />
      <div className={s.cardBody}>{children}</div>
    </motion.article>
  );
}
