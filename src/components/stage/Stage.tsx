"use client";

import { useEffect, useRef } from "react";
import type { StageData } from "./formations";
import { mountStage } from "./mount";
import s from "./Stage.module.css";

/*
  The stage behind the homepage: a fixed backdrop word and the block scene (engine.ts), driven by the scroll
  (mount.ts). Everything here is decoration on top of a page that reads on its own: no script, no WebGL or
  reduced motion all leave the chapters' own text, in each chapter's own colours.
*/
export function Stage({ data }: { data: StageData }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const wordRef = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    if (!canvasRef.current || !wordRef.current) return;
    return mountStage(canvasRef.current, wordRef.current, data, s.arrive);
  }, [data]);

  return (
    <div className={s.stage} data-stage aria-hidden="true">
      <p ref={wordRef} className={s.word} data-stage-word />
      <canvas ref={canvasRef} className={s.canvas} data-stage-canvas />
    </div>
  );
}
