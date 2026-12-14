import { describe, expect, it } from "vitest";
import {
  EXP9,
  exp9Saving,
  formations,
  GST,
  gstLabel,
  gstRemaining,
  makeTargets,
  NAME_BLOCKS,
  POOL,
  tcOutcomes,
  TONE,
  type StageData,
} from "./formations";

const data: StageData = { experiments: ["held", "failed", "open", "held", "open"] };
const shown = (t: ReturnType<typeof makeTargets>) => Array.from(t.scale).filter((s) => s > 0.5).length;

describe("the GST tower", () => {
  it("is 3,000 ms of 15 ms blocks", () => {
    expect(GST.blocks * GST.msPerBlock).toBe(3000);
  });

  it("stands at 200 blocks, then falls to one", () => {
    expect(gstRemaining(0)).toBe(200);
    expect(gstRemaining(1)).toBe(1);
    const out = makeTargets();
    formations.gst.fill(out, 0, 0, data);
    expect(shown(out)).toBe(200);
    formations.gst.fill(out, 1, 0, data);
    expect(shown(out)).toBe(1);
    expect(out.tone[0]).toBe(TONE.accent);
  });

  it("never stands taller as you scroll on", () => {
    let prev = Infinity;
    for (let t = 0; t <= 1; t += 0.01) {
      const n = gstRemaining(t);
      expect(n).toBeLessThanOrEqual(prev);
      prev = n;
    }
  });

  it("labels the counter honestly at both ends", () => {
    expect(gstLabel(200)).toBe("3,000+");
    expect(gstLabel(1)).toBe("<15");
    expect(gstLabel(100)).toBe("1,500");
  });
});

describe("Temporal Compute", () => {
  it("is 200 scenarios: 15 wins, 15 ties, 170 losses", () => {
    expect(tcOutcomes).toHaveLength(200);
    expect(tcOutcomes.filter((o) => o === "win")).toHaveLength(15);
    expect(tcOutcomes.filter((o) => o === "tie")).toHaveLength(15);
    expect(tcOutcomes.filter((o) => o === "loss")).toHaveLength(170);
  });

  it("colours every scenario once resolved", () => {
    const out = makeTargets();
    formations.temporal.fill(out, 1, 0, data);
    const tones = Array.from(out.tone.slice(0, 200));
    expect(tones.filter((x) => x === TONE.accent)).toHaveLength(15);
    expect(tones.filter((x) => x === TONE.alt)).toHaveLength(15);
    expect(tones.filter((x) => x === TONE.base)).toHaveLength(170);
  });
});

describe("FRONTIER exp-009", () => {
  it("drains from the modelled saving to the measured one", () => {
    expect(exp9Saving(0)).toBeCloseTo(EXP9.modelled);
    expect(exp9Saving(1)).toBeCloseTo(EXP9.measured);
    const out = makeTargets();
    formations.frontier.fill(out, 0, 0, data);
    expect(Array.from(out.tone.slice(0, 100)).filter((x) => x === TONE.alt)).toHaveLength(93);
    formations.frontier.fill(out, 1, 0, data);
    expect(Array.from(out.tone.slice(0, 100)).filter((x) => x === TONE.alt)).toHaveLength(6);
  });
});

describe("the research log", () => {
  it("is one block per experiment, coloured by its state", () => {
    const out = makeTargets();
    formations.log.fill(out, 1, 0, data);
    expect(shown(out)).toBe(data.experiments.length);
    expect(Array.from(out.tone.slice(0, 5))).toEqual([TONE.base, TONE.accent, TONE.dim, TONE.base, TONE.dim]);
  });
});

describe("every formation", () => {
  it("fits in the pool and writes finite targets", () => {
    expect(NAME_BLOCKS).toBeLessThanOrEqual(POOL);
    for (const [id, f] of Object.entries(formations)) {
      for (const t of [0, 0.5, 1]) {
        const out = makeTargets();
        f.fill(out, t, 3.2, data);
        expect(out.pos.every(Number.isFinite), id).toBe(true);
        expect(out.scale.every((s) => s >= 0 && Number.isFinite(s)), id).toBe(true);
      }
    }
  });
});
