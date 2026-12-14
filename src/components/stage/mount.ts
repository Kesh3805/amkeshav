import { exp9Saving, gstLabel, gstRemaining, isFormation, type StageData } from "./formations";
import { isWorld } from "./worlds";

/*
  The scroll reading that drives the stage, kept free of React so it can run anywhere the page's markup is.

  The page is a run of chapters, each a <section data-chapter="formation" data-world="colour">. The chapter that
  holds the middle of the screen is the one on stage: its colour world goes on <html data-world>, which repaints
  the page (globals.css), and its formation goes to the scene with how far through the chapter you are.
*/

type Chapter = { el: HTMLElement; formation: string; world: string; word: string; counter: string };

function webglOK() {
  try {
    const c = document.createElement("canvas");
    return !!(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    return false;
  }
}

export function mountStage(
  canvas: HTMLCanvasElement,
  word: HTMLElement,
  data: StageData,
  arriveClass: string,
): () => void {
  const root = document.documentElement;
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const chapters: Chapter[] = Array.from(document.querySelectorAll<HTMLElement>("[data-chapter]")).map((el) => ({
    el,
    formation: el.dataset.chapter ?? "",
    world: el.dataset.world ?? "",
    word: el.dataset.backdrop ?? "",
    counter: el.dataset.counter ?? "",
  }));
  if (!chapters.length) return () => {};

  let engine: import("./engine").Engine | null = null;
  let disposed = false;

  if (webglOK()) {
    import("./engine").then(({ createEngine }) => {
      if (disposed) return;
      try {
        engine = createEngine(canvas, { reduced, data });
        canvas.dataset.ready = "true";
        read();
      } catch {
        // No scene: the colour worlds and the text carry the page.
      }
    });
  }

  let lastWorld = "";
  let lastWord = "";
  let active = -1;

  function read() {
    const mid = window.innerHeight * 0.5;
    let at = 0;
    chapters.forEach((c, i) => {
      if (c.el.getBoundingClientRect().top <= mid) at = i;
    });
    const ch = chapters[at];
    const r = ch.el.getBoundingClientRect();
    // Progress through the chapter: 0 as its top reaches mid-screen, 1 as its bottom does.
    const t = Math.min(1, Math.max(0, (mid - r.top) / Math.max(1, r.height)));

    if (ch.world !== lastWorld && isWorld(ch.world)) {
      root.dataset.world = ch.world;
      lastWorld = ch.world;
    }

    let text = ch.word;
    if (ch.counter === "gst") text = gstLabel(gstRemaining(t));
    else if (ch.counter === "exp9") text = `${exp9Saving(t).toFixed(1)}%`;
    if (text !== lastWord) {
      word.textContent = text;
      lastWord = text;
    }
    if (at !== active) {
      active = at;
      word.dataset.counter = ch.counter || "none";
      // Replay the word's arrival when the chapter changes.
      word.classList.remove(arriveClass);
      void word.offsetWidth;
      word.classList.add(arriveClass);
    }

    if (engine && isFormation(ch.formation) && isWorld(ch.world)) {
      engine.set({ formation: ch.formation, world: ch.world, t });
    }
  }

  let raf = 0;
  const onScroll = () => {
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(read);
  };
  root.dataset.stage = "on";
  read();
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll);

  return () => {
    disposed = true;
    cancelAnimationFrame(raf);
    window.removeEventListener("scroll", onScroll);
    window.removeEventListener("resize", onScroll);
    engine?.destroy();
    delete root.dataset.stage;
    delete root.dataset.world;
  };
}
