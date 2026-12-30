"use client";

import { useEffect, useRef, useState } from "react";
import s from "./Race.module.css";

/*
  A real race, in the browser's own event loop: twenty requests wait on random delays and share one counter. The
  first way reads the stock, waits, then writes. The second checks and writes in one step, which is what the
  conditional UPDATE does in production.
*/
const REQUESTS = 20;
type Way = "naive" | "atomic";
const wait = () =>
  new Promise<void>((done) => setTimeout(done, 80 + Math.random() * 420));

async function redeem(way: Way, shelf: { stock: number }) {
  await wait();
  if (way === "atomic") return shelf.stock > 0 ? (shelf.stock--, true) : false;
  const seen = shelf.stock;
  await wait();
  if (seen < 1) return false;
  shelf.stock = seen - 1;
  return true;
}

const fresh = (): (boolean | undefined)[] => Array.from({ length: REQUESTS });
const ways: { way: Way; name: string }[] = [
  { way: "naive", name: "Read the stock, then update it" },
  { way: "atomic", name: "Check and update in one step" },
];

export function Race() {
  const [seen, setSeen] = useState({ naive: fresh(), atomic: fresh() });
  const [state, setState] = useState<"ready" | "running" | "done">("ready");
  const live = useRef(true);
  useEffect(() => {
    live.current = true;
    return () => void (live.current = false);
  }, []);

  const run = async () => {
    setSeen({ naive: fresh(), atomic: fresh() });
    setState("running");
    await Promise.all(
      ways.flatMap(({ way }) => {
        const shelf = { stock: 1 };
        return fresh().map(async (_, i) => {
          const won = await redeem(way, shelf);
          if (live.current)
            setSeen((all) => ({
              ...all,
              [way]: all[way].map((x, j) => (j === i ? won : x)),
            }));
        });
      }),
    );
    if (live.current) setState("done");
  };

  return (
    <div className={s.race} data-state={state}>
      {ways.map(({ way, name }) => {
        const sold = seen[way].filter(Boolean).length;
        return (
          <div key={way} data-way={way}>
            <p>{name}</p>
            <div className={s.phones} aria-hidden="true">
              {seen[way].map((won, i) => (
                <i key={i} data-won={won} />
              ))}
            </div>
            <p className={s.sold} role="status">
              {state === "ready"
                ? "1 item, 20 phones"
                : `${sold} sold${state === "done" && sold > 1 ? `, ${sold - 1} too many` : ""}`}
            </p>
          </div>
        );
      })}
      <button type="button" onClick={run} disabled={state === "running"}>
        {state === "done" ? "Scan again" : "Scan all 20 at once"}
      </button>
    </div>
  );
}
