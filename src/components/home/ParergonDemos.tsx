"use client";

import { ParergonMessage } from "@parergon/react";
import { readResult } from "@parergon/react/describe";
import { useDeferredValue, useId, useMemo, useState } from "react";
import { Drawn } from "./Drawn";
import s from "./ParergonDemos.module.css";

/* ---------------------------------------------------------------- your own JSON */

const samples = {
  "Sign-ups": {
    signups: [
      { month: "2026-01", count: 12 },
      { month: "2026-02", count: 19 },
      { month: "2026-03", count: 17 },
      { month: "2026-04", count: 31 },
      { month: "2026-05", count: 44 },
      { month: "2026-06", count: 58 },
    ],
  },
  "API health": [212, 208, 231, 344, 226, 205, 198].map((latency_ms, i) => ({
    date: `2026-06-0${i + 1}`,
    latency_ms,
  })),
  "To-do list": {
    month_end: [
      { task: "Count the stock", done: true },
      { task: "Close the books", done: true },
      { task: "Send the report", done: false },
    ],
  },
};
type Sample = keyof typeof samples;
const names = Object.keys(samples) as Sample[];
/** One row to a line, so a sample fits the box. */
const written = (value: unknown) =>
  JSON.stringify(value, null, 2).replace(
    /\{\s+([^{}[\]]*?)\s+\}/g,
    (_, inside: string) => `{ ${inside.replace(/\s*\n\s*/g, " ")} }`,
  );
const MOST = 50_000;

function read(text: string) {
  if (!text.trim()) return { problem: "Paste some JSON, or pick a sample." };
  if (text.length > MOST)
    return { problem: "That is too long for this box. Try a smaller piece." };
  try {
    const { data, descriptors } = readResult(JSON.parse(text));
    return descriptors.length
      ? { data, descriptors }
      : { problem: "Valid JSON, but there is nothing in it to draw yet." };
  } catch (e) {
    return {
      problem: `Not valid JSON yet. ${e instanceof Error ? e.message : ""}`,
    };
  }
}

export function YourJson() {
  const id = useId();
  const [text, setText] = useState(() => written(samples[names[0]]));
  const shown = useDeferredValue(text);
  const result = useMemo(() => read(shown), [shown]);
  return (
    <div className={s.json}>
      <div className={s.editor}>
        <div className={s.samples} role="group" aria-label="Sample data">
          {names.map((name) => (
            <button
              key={name}
              type="button"
              aria-pressed={text === written(samples[name])}
              onClick={() => setText(written(samples[name]))}
            >
              {name}
            </button>
          ))}
        </div>
        <label htmlFor={id}>JSON</label>
        <textarea
          id={id}
          value={text}
          onChange={(e) => setText(e.target.value)}
          spellCheck={false}
          autoComplete="off"
          autoCapitalize="off"
        />
      </div>
      <div
        className={s.result}
        role="region"
        aria-label="What Parergon draws"
        data-result
      >
        {result.data === undefined ? (
          <p role="status">{result.problem}</p>
        ) : (
          <Drawn>
            <ParergonMessage
              message=""
              data={result.data}
              descriptors={result.descriptors}
            />
          </Drawn>
        )}
      </div>
    </div>
  );
}
