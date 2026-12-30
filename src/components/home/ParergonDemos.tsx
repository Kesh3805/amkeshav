"use client";

import { ParergonMessage, type JsonValue } from "@parergon/react";
import { readResult } from "@parergon/react/describe";
import { useDeferredValue, useId, useMemo, useState } from "react";
import { message } from "./answers";
import { Drawn } from "./Drawn";
import s from "./ParergonDemos.module.css";

/* ---------------------------------------------------------------- your own JSON */

const samples = {
  "Energy bill": {
    currency: "GBP",
    total_cost: 412.6,
    months: [
      { month: "2026-01", cost: 96.4 },
      { month: "2026-02", cost: 84.1 },
      { month: "2026-03", cost: 71.2 },
      { month: "2026-04", cost: 58.9 },
      { month: "2026-05", cost: 52.3 },
      { month: "2026-06", cost: 49.7 },
    ],
    rooms: [
      { room: "Kitchen", used_kwh: 640 },
      { room: "Living room", used_kwh: 418 },
      { room: "Bathroom", used_kwh: 371 },
      { room: "Bedroom", used_kwh: 265 },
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
        <label htmlFor={id}>Your app’s JSON. Change anything.</label>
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

/* ---------------------------------------------------------------- a total you can open */

const quarter = {
  months: [
    { month: "April", revenue: 471000 },
    { month: "May", revenue: 489000 },
    { month: "June", revenue: 522000 },
  ],
};
const total = message("total", "Here is revenue for the second quarter.", {
  root: { type: "Card", props: {}, children: ["total", "chart"] },
  chart: {
    type: "LineChart",
    props: {
      title: "Revenue by month",
      unit: "USD",
      x: "month",
      xLabel: "Month",
      y: ["revenue"],
      labels: ["Revenue"],
      data: { path: "/months" },
    },
  },
  total: {
    type: "Total",
    props: {
      label: "Revenue",
      unit: "USD",
      partWord: "month",
      name: "month",
      value: "revenue",
      parts: { path: "/months" },
    },
  },
});

export function OpenTotal() {
  return (
    <div className={s.panel} data-total>
      <Drawn>
        <ParergonMessage message={total} data={quarter} mode="planned" />
      </Drawn>
    </div>
  );
}

/* ---------------------------------------------------------------- a number the model made up */

const forecast = { forecast: 1520000 };
const plan = (id: string, value: unknown) =>
  message(id, "Next quarter should come in a little higher.", {
    root: {
      type: "Kpi",
      props: { label: "Revenue next quarter", unit: "USD", value },
    },
  });
const pointed = plan("pointed", { path: "/forecast" });

export function MakeItLie() {
  const [typed, setTyped] = useState("9000000");
  const number = Number(typed) || 0;
  const forged = useMemo(() => plan("forged", number), [number]);
  return (
    <div className={s.lie}>
      <section data-forged>
        <h4>The model types a number</h4>
        <label className={s.code}>
          <span>&quot;value&quot;:</span>
          <input
            aria-label="A made-up number"
            inputMode="numeric"
            value={typed}
            maxLength={12}
            onChange={(e) => setTyped(e.target.value.replace(/\D/g, ""))}
          />
        </label>
        <div className={s.panel}>
          <Drawn>
            <ParergonMessage
              message={forged}
              data={forecast as JsonValue}
              mode="planned"
            />
          </Drawn>
        </div>
      </section>
      <section>
        <h4>The model points at your data</h4>
        <p className={s.code}>&quot;value&quot;: {`{ "path": "/forecast" }`}</p>
        <div className={s.panel}>
          <Drawn>
            <ParergonMessage
              message={pointed}
              data={forecast as JsonValue}
              mode="planned"
            />
          </Drawn>
        </div>
      </section>
    </div>
  );
}
