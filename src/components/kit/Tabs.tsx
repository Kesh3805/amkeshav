"use client";

import { motion } from "motion/react";
import { useId, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import s from "./kit.module.css";

/*
  Tabs with a pill that slides to the chosen one. After Motion Primitives' Animated Tabs (MIT). Without scripts
  every panel shows, one after another, under its own heading; with them, one panel at a time.
*/
export function Tabs({ tabs, label }: { tabs: { id: string; label: string; count?: number; panel: ReactNode }[]; label: string }) {
  const [active, setActive] = useState(tabs[0]?.id);
  // True once hydrated in a browser; false on the server and in the first client render, so markup matches.
  const ready = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );
  const base = useId();
  const refs = useRef<(HTMLButtonElement | null)[]>([]);

  const key = (e: React.KeyboardEvent, i: number) => {
    const n = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (!n) return;
    e.preventDefault();
    const j = (i + n + tabs.length) % tabs.length;
    setActive(tabs[j].id);
    refs.current[j]?.focus();
  };

  return (
    <div className={s.tabs} data-ready={ready || undefined}>
      <div role="tablist" aria-label={label} className={s.tabList} hidden={!ready}>
        {tabs.map((t, i) => (
          <button
            key={t.id}
            ref={(el) => {
              refs.current[i] = el;
            }}
            role="tab"
            id={`${base}-tab-${t.id}`}
            aria-selected={active === t.id}
            aria-controls={`${base}-panel-${t.id}`}
            tabIndex={active === t.id ? 0 : -1}
            className={s.tab}
            onClick={() => setActive(t.id)}
            onKeyDown={(e) => key(e, i)}
          >
            {active === t.id && (
              <motion.span
                layoutId={`${base}-pill`}
                className={s.tabPill}
                transition={{ type: "spring", stiffness: 380, damping: 32 }}
              />
            )}
            <span className={s.tabText}>
              {t.label}
              {t.count !== undefined && <span className={s.tabCount}>{t.count}</span>}
            </span>
          </button>
        ))}
      </div>
      {tabs.map((t) => (
        <div
          key={t.id}
          role={ready ? "tabpanel" : undefined}
          id={`${base}-panel-${t.id}`}
          aria-labelledby={ready ? `${base}-tab-${t.id}` : undefined}
          hidden={ready && active !== t.id}
          className={s.tabPanel}
        >
          {!ready && <h3 className={s.tabFallback}>{t.label}</h3>}
          {t.panel}
        </div>
      ))}
    </div>
  );
}
