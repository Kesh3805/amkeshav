"use client";

import { useState } from "react";
import s from "./Home.module.css";

export function Redemption() {
  const [attempts, setAttempts] = useState<number[]>([]);
  const winner = attempts[0] ?? null;
  const run = () => {
    // Simulate an arbitrary acquisition order at the serialized inventory update.
    const queue = Array.from({ length: 20 }, (_, i) => i);
    for (let i = queue.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [queue[i], queue[j]] = [queue[j], queue[i]];
    }
    setAttempts(queue);
  };
  return (
    <div className={s.lab}>
      <div className={s.titleRow}>
        Simulation <span>20 requests · 1 item</span>
      </div>
      <div className={s.scans} aria-hidden="true">
        {Array.from({ length: 20 }, (_, i) => (
          <i key={i} data-result={winner === null ? "idle" : winner === i ? "win" : "out"}>
            {i + 1}
          </i>
        ))}
      </div>
      <div className={s.actions}>
        <button onClick={run}>{winner === null ? "Run race" : "Run again"}</button>
        <span role="status" className={s.raceStatus}>
          {winner === null ? "Ready to redeem" : `#${winner + 1} wins · ${attempts.length - 1} declined`}
        </span>
      </div>
    </div>
  );
}

const trace = [
  ["5 Jun · 14:00", "Deploy", "Two reports support Friday releases."],
  ["8 Jun · 09:00", "Hold", "An incident led to a change freeze."],
] as const;

export function Replay() {
  const [revised, setRevised] = useState(false);
  const [date, decision, why] = trace[Number(revised)];
  return (
    <div className={s.lab}>
      <div className={s.titleRow}>
        Sample replay <span>{date}</span>
      </div>
      <div aria-live="polite">
        <strong>{decision}</strong>
        <p>{why}</p>
      </div>
      <button onClick={() => setRevised(!revised)}>{revised ? "Replay original" : "Apply new evidence"}</button>
    </div>
  );
}

const asks = [
  { price: 101, size: 4 },
  { price: 102, size: 6 },
  { price: 103, size: 5 },
];
export function OrderBook() {
  const [qty, setQty] = useState(0);
  const book = asks.map(({ price, size }, index) => {
    const cheaper = asks.slice(0, index).reduce((sum, order) => sum + order.size, 0);
    const fill = Math.min(size, Math.max(0, qty - cheaper));
    return { price, left: size - fill };
  });
  return (
    <div className={s.lab}>
      <div className={s.titleRow}>
        Simulated asks <span>Buy limit $103</span>
      </div>
      <div className={s.book} aria-live="polite">
        {book.map(({ price, left }) => (
          <div key={price}>
            <span>${price}</span>
            <i style={{ width: `${(left / 6) * 100}%` }} />
            {left} left
          </div>
        ))}
      </div>
      <label className={s.range}>
        Buy {qty} units
        <input
          aria-label="Buy quantity"
          type="range"
          min="0"
          max="15"
          value={qty}
          onChange={(e) => setQty(Number(e.target.value))}
        />
      </label>
    </div>
  );
}

const savings = [
  ["Cost model", 92.9],
  ["Windows", 6.4],
  ["Linux", 33.6],
] as const;
export function Comparison() {
  const [linux, setLinux] = useState(false);
  return (
    <div className={s.lab}>
      <div className={s.titleRow}>Verification time saved</div>
      {[savings[0], savings[linux ? 2 : 1]].map(([name, value]) => (
        <div className={s.compare} key={name}>
          {name}
          <span className={s.bar}>
            <i style={{ width: value + "%" }} />
          </span>
          {value}%
        </div>
      ))}
      <button onClick={() => setLinux(!linux)}>Show {linux ? "Windows" : "Linux"} run</button>
    </div>
  );
}
