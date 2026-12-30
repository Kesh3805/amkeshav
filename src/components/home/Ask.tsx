"use client";

import Link from "next/link";
import {
  createEngineStore,
  ParergonMessage,
  type EngineStore,
  type JsonValue,
  type StreamEvent,
} from "@parergon/react";
import { useEffect, useRef, useState } from "react";
import { answers, type Answer } from "./answers";
import { Drawn, registry } from "./Drawn";
import s from "./Ask.module.css";

/** The written answer as the events a server would stream: words a few at a time, then the figures. */
function eventsOf({ id, message, data }: Answer): StreamEvent[] {
  const out: object[] = [{ type: "message.start", data }];
  for (const part of message.parts) {
    if (part.type === "text")
      for (const delta of part.text.match(/(?:\S+\s*){1,3}/g) ?? [])
        out.push({ type: "text.delta", partId: part.id, delta });
    else if (part.type === "surface")
      out.push({ type: "surface.snapshot", surface: part.surface });
  }
  out.push({ type: "message.end" });
  return out.map((event, seq) => ({
    v: 1,
    messageId: id,
    streamId: "home",
    seq,
    ...event,
  })) as StreamEvent[];
}

export function Ask() {
  const [asked, setAsked] = useState(answers[0]);
  // The first answer is in the page as it is served. The ones a visitor asks for stream through the engine.
  const [store, setStore] = useState<EngineStore>();
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  const ask = (next: Answer) => {
    clearTimeout(timer.current);
    const engine = createEngineStore({ registry });
    const events = eventsOf(next);
    setAsked(next);
    setStore(engine);
    if (matchMedia("(prefers-reduced-motion: reduce)").matches)
      return engine.dispatch(events);
    let i = 0;
    const step = () => {
      engine.dispatch([events[i++]]);
      if (i < events.length) timer.current = setTimeout(step, 38);
    };
    step();
  };

  return (
    <div className={s.ask}>
      <div className={s.questions} role="group" aria-label="Ask about my work">
        {answers.map((a) => (
          <button
            key={a.id}
            type="button"
            aria-pressed={a === asked}
            onClick={() => ask(a)}
          >
            {a.question}
          </button>
        ))}
      </div>
      <div className={s.sheet} data-asked={asked.id}>
        <h2>{asked.question}</h2>
        <div className={s.answer}>
          <Drawn>
            {store ? (
              <ParergonMessage
                key={asked.id}
                store={store}
                messageId={asked.id}
                mode="planned"
              />
            ) : (
              <ParergonMessage
                message={asked.message}
                data={asked.data as JsonValue}
                mode="planned"
              />
            )}
          </Drawn>
        </div>
        <Link href={asked.href} className={s.more}>
          {asked.more}
        </Link>
        <details className={s.data} key={`${asked.id}-data`}>
          <summary>See the data behind it</summary>
          <pre tabIndex={0}>{JSON.stringify(asked.data, null, 2)}</pre>
        </details>
      </div>
    </div>
  );
}
