"use client";

import { motion } from "motion/react";
import { useId, useState, type ReactNode } from "react";
import s from "./kit.module.css";

/*
  A list whose hovered or focused row gets a soft panel that slides from row to row. After Motion Primitives'
  Animated Background (MIT). The rows are ordinary links; the panel is decoration.
*/
export function HoverList({
  items,
  className = "",
  ordered = false,
  label,
}: {
  items: { key: string; node: ReactNode }[];
  className?: string;
  ordered?: boolean;
  label?: string;
}) {
  const [on, setOn] = useState<string | null>(null);
  const layoutId = useId();
  const List = ordered ? "ol" : "ul";
  return (
    <List className={`${s.hoverList} ${className}`} aria-label={label} onPointerLeave={() => setOn(null)}>
      {items.map(({ key, node }) => (
        <li
          key={key}
          className={s.hoverItem}
          onPointerEnter={() => setOn(key)}
          onFocus={() => setOn(key)}
          onBlur={() => setOn((k) => (k === key ? null : k))}
        >
          {on === key && (
            <motion.span
              layoutId={layoutId}
              aria-hidden="true"
              className={s.hoverPanel}
              transition={{ type: "spring", stiffness: 420, damping: 36 }}
            />
          )}
          {node}
        </li>
      ))}
    </List>
  );
}
