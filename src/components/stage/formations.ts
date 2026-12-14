import { fixtureEdges, fixtureNodes } from "@/lib/fixture";

/*
  The blocks' formations. The homepage is one scene: a fixed pool of identical blocks that rebuilds itself into
  each piece of work as you scroll. Every formation is a pure function of the chapter's scroll progress (t, 0 to 1)
  and the clock, so the numbers it draws can be tested without a browser.

  Each formation writes a target for every block in the pool: position (in block units, one block is 1 wide),
  scale (0 hides a block), tone (an index into the chapter's palette, see worlds.ts) and tilt (a fixed roll about
  the view axis, in radians, used as a second cue next to colour). The scene springs each block towards its target,
  so a change of formation is a rebuild, not a cut.

  Where a formation encodes a number, the encoding is exact and stated on the page:
  - GST: one block is 15 ms. 200 blocks are 3,000 ms (the query at peak, before); one block is 15 ms (after).
  - Temporal Compute: one block per scenario, 200 of them: 15 wins, 15 ties, 170 losses against EDF.
  - FRONTIER exp-009: a 10 by 10 grid, one block per percentage point of saving, rounded: 93 modelled, 6 measured.
  - The research log: one block per registered experiment, in the order of the log.
*/

export const POOL = 640;

/** Palette slots. What each one means is up to the formation; the chapter's world gives it a colour. */
export const TONE = { base: 0, accent: 1, alt: 2, dim: 3 } as const;

export type Targets = {
  pos: Float32Array;
  scale: Float32Array;
  tone: Uint8Array;
  tilt: Float32Array;
};

/** Where on screen the formation sits. "wide": across the top (the name). "right": beside the text on a
    wide screen, above it on a phone. "full": the whole screen, behind the text. */
export type Frame = "wide" | "right" | "full";

export type StageData = {
  /** Every registered experiment, in log order, as held / failed / open. */
  experiments: ("held" | "failed" | "open")[];
};

export type Formation = {
  frame: Frame;
  /** Width and height (in block units) that must fit in the frame. */
  bounds: [number, number];
  /** Tilt of the whole formation towards the viewer, radians (pitch, yaw). */
  pose: [number, number];
  fill(out: Targets, t: number, time: number, data: StageData): void;
};

export function makeTargets(n = POOL): Targets {
  return {
    pos: new Float32Array(n * 3),
    scale: new Float32Array(n),
    tone: new Uint8Array(n),
    tilt: new Float32Array(n),
  };
}

// ---------------------------------------------------------------- helpers

export const clamp01 = (x: number) => (x < 0 ? 0 : x > 1 ? 1 : x);
export const smooth = (x: number) => {
  const c = clamp01(x);
  return c * c * (3 - 2 * c);
};
const span = (t: number, a: number, b: number) => smooth((t - a) / (b - a));

/** A small seeded generator, so every load draws the same scatter and the same shuffles. */
export function rng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let x = Math.imul(s ^ (s >>> 15), 1 | s);
    x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x;
    return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
  };
}

/** A fixed random order of 0..n-1. */
export function order(n: number, seed: number) {
  const r = rng(seed);
  const a = Array.from({ length: n }, (_, i) => i);
  for (let i = n - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** Per-block constants: where a hidden block waits, and a phase for idle motion. */
const scatter = (() => {
  const r = rng(7);
  return Array.from({ length: POOL }, () => [r() * 2 - 1, r() * 2 - 1, r() * 2 - 1, r() * Math.PI * 2]);
})();

function set(out: Targets, i: number, x: number, y: number, z: number, s: number, tone: number, tilt = 0) {
  out.pos[i * 3] = x;
  out.pos[i * 3 + 1] = y;
  out.pos[i * 3 + 2] = z;
  out.scale[i] = s;
  out.tone[i] = tone;
  out.tilt[i] = tilt;
}

/** Hide every block from `from` on: it shrinks to nothing near the formation, so it can grow back from there. */
function hideRest(out: Targets, from: number, spread: [number, number, number]) {
  for (let i = from; i < POOL; i++) {
    const [a, b, c] = scatter[i];
    set(out, i, a * spread[0], b * spread[1], c * spread[2], 0, TONE.dim);
  }
}

// ---------------------------------------------------------------- the name, in blocks

/** A 5 by 7 face, drawn for the six letters it has to set. Rows top to bottom. */
const glyphs: Record<string, string[]> = {
  K: ["10001", "10010", "10100", "11000", "10100", "10010", "10001"],
  E: ["11111", "10000", "10000", "11110", "10000", "10000", "11111"],
  S: ["01111", "10000", "10000", "01110", "00001", "00001", "11110"],
  H: ["10001", "10001", "10001", "11111", "10001", "10001", "10001"],
  A: ["01110", "10001", "10001", "11111", "10001", "10001", "10001"],
  V: ["10001", "10001", "10001", "10001", "10001", "01010", "00100"],
};

/** Cells of a word set in the face: [column, row], row 0 at the top. */
export function wordCells(word: string) {
  const cells: [number, number][] = [];
  [...word].forEach((ch, k) => {
    glyphs[ch].forEach((row, r) => {
      [...row].forEach((bit, c) => {
        if (bit === "1") cells.push([k * 6 + c, r]);
      });
    });
  });
  return { cells, cols: word.length * 6 - 1, rows: 7 };
}

const NAME = wordCells("KESHAV");
const NAME_DEPTH = 2;
const NAME_PITCH = 1.06;
/** Blocks the name uses: its cells, two deep, and the full stop. */
export const NAME_BLOCKS = NAME.cells.length * NAME_DEPTH + 1;

const hero: Formation = {
  frame: "wide",
  bounds: [(NAME.cols + 2.4) * NAME_PITCH, NAME.rows * NAME_PITCH + 2],
  pose: [-0.08, -0.12],
  fill(out, t, time) {
    const w = (NAME.cols + 2) * NAME_PITCH;
    const x0 = -w / 2;
    const y0 = ((NAME.rows - 1) * NAME_PITCH) / 2;
    // As the opening scrolls away the letters loosen, one column at a time, ready to become the next thing.
    const loosen = span(t, 0.55, 1);
    let i = 0;
    for (const [c, r] of NAME.cells) {
      for (let d = 0; d < NAME_DEPTH; d++) {
        const ph = scatter[i][3];
        const wave = Math.sin(time * 1.1 + c * 0.32 + d) * 0.12;
        const drift = loosen * (0.6 + 0.4 * Math.sin(ph)) * (c / NAME.cols);
        set(out, i, x0 + c * NAME_PITCH, y0 - r * NAME_PITCH - drift * 3, -d * NAME_PITCH + wave + drift * 4, 1, TONE.base);
        i++;
      }
    }
    // The full stop: the one block in the accent colour.
    set(out, i, x0 + (NAME.cols + 1.2) * NAME_PITCH, y0 - 6 * NAME_PITCH, Math.sin(time * 1.6) * 0.2, 1, TONE.accent);
    i++;
    hideRest(out, i, [24, 10, 6]);
  },
};

// ---------------------------------------------------------------- GST: 200 blocks become one

export const GST = { blocks: 200, msPerBlock: 15, cols: 5, deep: 2 } as const;

/** How many blocks of the GST tower still stand at progress t. 200 before, 1 after. */
export function gstRemaining(t: number) {
  const p = span(t, 0.18, 0.78);
  return Math.max(1, Math.round(GST.blocks - p * (GST.blocks - 1)));
}

/** The counter that goes with it: "3,000+" ms, the count in between, then "<15". */
export function gstLabel(remaining: number) {
  if (remaining >= GST.blocks) return "3,000+";
  if (remaining <= 1) return "<15";
  return (remaining * GST.msPerBlock).toLocaleString("en-US");
}

const P = 1.1;
const layers = GST.blocks / (GST.cols * GST.deep);

const gst: Formation = {
  frame: "right",
  bounds: [GST.cols * P + 6, layers * P + 2],
  pose: [-0.16, 0.55],
  fill(out, t) {
    const left = gstRemaining(t);
    const x0 = -((GST.cols - 1) * P) / 2;
    const y0 = -((layers - 1) * P) / 2;
    for (let k = 0; k < GST.blocks; k++) {
      const layer = Math.floor(k / (GST.cols * GST.deep));
      const inLayer = k % (GST.cols * GST.deep);
      const x = x0 + (inLayer % GST.cols) * P;
      const z = (Math.floor(inLayer / GST.cols) - 0.5) * P;
      const y = y0 + layer * P;
      // The bottom-left block is the one that survives; it carries the accent from the start.
      const tone = k === 0 ? TONE.accent : TONE.base;
      if (k < left) set(out, k, x, y, z, 1, tone);
      else {
        // Knocked off the top: it falls past the foot of the tower and out, shrinking as it goes.
        const [a, , c] = scatter[k];
        set(out, k, x + a * 14, y0 - 12 - Math.abs(c) * 10, z + c * 10, 0, tone, a * 2);
      }
    }
    hideRest(out, GST.blocks, [8, 14, 6]);
  },
};

// ---------------------------------------------------------------- Temporal Compute: 200 scenarios

export const TC = { wins: 15, ties: 15, losses: 170, cols: 20, rows: 10 } as const;

/** Outcome of each of the 200 scenario blocks, in grid order: wins and ties scattered through the losses. */
export const tcOutcomes = (() => {
  const o: ("win" | "tie" | "loss")[] = [
    ...Array<"win">(TC.wins).fill("win"),
    ...Array<"tie">(TC.ties).fill("tie"),
    ...Array<"loss">(TC.losses).fill("loss"),
  ];
  return order(o.length, 31).map((i) => o[i]);
})();
const tcReveal = order(200, 47);
const tcRank = new Array<number>(200);
tcReveal.forEach((blk, rank) => (tcRank[blk] = rank));

const temporal: Formation = {
  frame: "right",
  bounds: [TC.cols * P, TC.rows * P + 3],
  pose: [-0.5, 0.18],
  fill(out, t, time) {
    const resolved = span(t, 0.08, 0.62) * 200;
    const x0 = -((TC.cols - 1) * P) / 2;
    const y0 = ((TC.rows - 1) * P) / 2;
    for (let k = 0; k < 200; k++) {
      const x = x0 + (k % TC.cols) * P;
      const y = y0 - Math.floor(k / TC.cols) * P;
      const o = tcOutcomes[k];
      if (tcRank[k] < resolved) {
        // A win stands up out of the field, a tie half way, a loss sinks a little.
        const lift = o === "win" ? 1.3 + Math.sin(time * 2 + k) * 0.08 : o === "tie" ? 0.5 : -0.25;
        const tone = o === "win" ? TONE.accent : o === "tie" ? TONE.alt : TONE.base;
        set(out, k, x, y, lift, o === "loss" ? 0.9 : 1, tone, o === "tie" ? Math.PI / 4 : 0);
      } else set(out, k, x, y, 0, 0.72, TONE.dim);
    }
    hideRest(out, 200, [12, 8, 4]);
  },
};

// ---------------------------------------------------------------- FRONTIER exp-009: 92.9% modelled, 6.4% measured

export const EXP9 = { modelled: 92.9, measured: 6.4 } as const;

/** The saving shown at progress t, in percent: the model's figure falling to the measured one. */
export function exp9Saving(t: number) {
  const p = span(t, 0.22, 0.74);
  return EXP9.modelled + (EXP9.measured - EXP9.modelled) * p;
}

const exp9Order = order(100, 59);
const exp9Rank = new Array<number>(100);
exp9Order.forEach((blk, rank) => (exp9Rank[blk] = rank));

const frontier: Formation = {
  frame: "right",
  bounds: [10 * P + 2, 10 * P + 2],
  pose: [-0.3, -0.42],
  fill(out, t) {
    const lit = Math.round(exp9Saving(t));
    const x0 = -(9 * P) / 2;
    for (let k = 0; k < 100; k++) {
      const x = x0 + (k % 10) * P;
      const y = -x0 - Math.floor(k / 10) * P;
      // Lit blocks are the saving: raised, dark. The rest sit back in the paper colour.
      if (exp9Rank[k] < lit) set(out, k, x, y, 1.4, 1, TONE.alt);
      else set(out, k, x, y, 0, 0.84, TONE.dim);
    }
    hideRest(out, 100, [10, 10, 4]);
  },
};

// ---------------------------------------------------------------- the research log: every registered experiment

const LOG_P = 2.5;

const log: Formation = {
  frame: "right",
  bounds: [5 * LOG_P + 1, 5 * LOG_P + 1],
  pose: [-0.22, 0.4],
  fill(out, t, time, data) {
    const n = Math.min(data.experiments.length, 64);
    const cols = Math.ceil(Math.sqrt(n));
    const rows = Math.ceil(n / cols);
    const x0 = -((cols - 1) * LOG_P) / 2;
    const y0 = ((rows - 1) * LOG_P) / 2;
    const arrive = span(t, 0, 0.3) * n * 1.4;
    for (let k = 0; k < n; k++) {
      const st = data.experiments[k];
      const x = x0 + (k % cols) * LOG_P;
      const y = y0 - Math.floor(k / cols) * LOG_P;
      const on = k < arrive;
      const bob = Math.sin(time * 0.9 + k * 0.7) * 0.18;
      // Held: square on, light. Failed: turned to a diamond, red. Open: grey and set back.
      const tone = st === "held" ? TONE.base : st === "failed" ? TONE.accent : TONE.dim;
      const z = st === "held" ? 0.8 : st === "failed" ? 0.4 : -0.6;
      set(out, k, x, y + bob, on ? z : -6, on ? (st === "open" ? 1.5 : 1.85) : 0, tone, st === "failed" ? Math.PI / 4 : 0);
    }
    hideRest(out, n, [10, 10, 6]);
  },
};

// ---------------------------------------------------------------- ReviewGraph: the impact graph of one change

/* The auth-bypass fixture, as the project publishes it (src/lib/fixture.ts): the changed method is the seed;
   callers, the unguarded route, the interface and the test are impacted; the permission check the change
   removed exists only in the base graph; two decoys share a name with the change and must not be flagged. */
const G = 3.4;
const nodeAt = new Map(fixtureNodes.map((n) => [n.id, n.pos.map((v) => v * G) as [number, number, number]]));

const graph: Formation = {
  frame: "right",
  bounds: [26, 24],
  pose: [-0.2, 0],
  fill(out, t, time) {
    // The graph turns with the scroll and drifts slowly on its own.
    const turn = time * 0.08 + t * 2.4;
    const cos = Math.cos(turn);
    const sin = Math.sin(turn);
    let i = 0;
    const put = (x: number, y: number, z: number, s: number, tone: number, tilt = 0) => {
      set(out, i++, x * cos + z * sin, y, -x * sin + z * cos, s, tone, tilt);
    };
    const cluster = ([cx, cy, cz]: [number, number, number], n: number, s: number, tone: number) => {
      const o = ((n - 1) * s) / 2;
      for (let a = 0; a < n; a++)
        for (let b = 0; b < n; b++)
          for (let c = 0; c < n; c++) put(cx + a * s - o, cy + b * s - o, cz + c * s - o, s * 0.92, tone);
    };
    // The base graph: the callee the change removed, shown once you have turned far enough.
    const base = span(t, 0.45, 0.7);
    for (const [a, b] of fixtureEdges) {
      const [ax, ay, az] = nodeAt.get(a)!;
      const [bx, by, bz] = nodeAt.get(b)!;
      const removed = b === "rm";
      const n = Math.max(3, Math.round(Math.hypot(bx - ax, by - ay, bz - az) / 1.4));
      for (let k = 1; k < n; k++) {
        const f = k / n;
        put(ax + (bx - ax) * f, ay + (by - ay) * f, az + (bz - az) * f, 0.36 * (removed ? base : 1), removed ? TONE.dim : TONE.base);
      }
    }
    for (const node of fixtureNodes) {
      const at = nodeAt.get(node.id)!;
      if (node.role === "seed") cluster(at, 3, 0.9, TONE.accent);
      else if (node.role === "impacted") cluster(at, 2, 0.9, TONE.alt);
      else if (node.role === "removed") cluster(at, 2, 0.9 * Math.max(base, 0.001), TONE.dim);
      // A comment-only edit: changed, but not a seed. One small block, unconnected.
      else if (node.role === "changed") put(at[0], at[1], at[2], 0.8, TONE.base);
      // Decoys: turned away, outside, unconnected.
      else put(at[0], at[1], at[2], 1.3, TONE.dim, Math.PI / 4);
    }
    hideRest(out, i, [14, 12, 14]);
  },
};

// ---------------------------------------------------------------- the index: everything, loose

const cloud: Formation = {
  frame: "full",
  bounds: [60, 34],
  pose: [0, 0],
  fill(out, _t, time) {
    for (let i = 0; i < POOL; i++) {
      const [a, b, c, ph] = scatter[i];
      const x = a * 34 + Math.sin(time * 0.15 + ph) * 1.5;
      const y = b * 20 + Math.cos(time * 0.2 + ph) * 1.2;
      set(out, i, x, y, c * 18 - 6, 0.5 + 0.25 * Math.abs(Math.sin(ph)), i % 23 === 0 ? TONE.accent : TONE.dim, ph);
    }
  },
};

// ---------------------------------------------------------------- the end: the full stop, and an open ring

const contact: Formation = {
  frame: "right",
  bounds: [24, 24],
  pose: [-0.2, 0],
  fill(out, t, time) {
    const n = 96;
    const turn = time * 0.25 + t * 1.5;
    for (let k = 0; k < n; k++) {
      // A ring with a gap in it, turning: room for one more.
      const a = (k / n) * Math.PI * 1.8 + turn;
      set(out, k, Math.cos(a) * 10, Math.sin(a) * 10, Math.sin(a * 3 + time) * 0.6, 0.9, TONE.base);
    }
    set(out, n, 0, 0, 0, 3.2, TONE.accent, time * 0.3);
    hideRest(out, n + 1, [12, 12, 8]);
  },
};

export const formations = { hero, gst, temporal, frontier, log, graph, cloud, contact } satisfies Record<string, Formation>;
export type FormationId = keyof typeof formations;
export const isFormation = (id: string | undefined): id is FormationId => !!id && id in formations;
