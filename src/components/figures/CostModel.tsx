"use client";

import { useId, useState, type CSSProperties } from "react";
import { CASES_FULL, fittedSaving, modelledSaving, type Fit } from "@/components/unwritten/folio/nomogram";
import s from "./figures.module.css";

/*
  exp-009 as an instrument. The same fitted model the nomogram draws (nomogram.ts): a verification costs a fixed
  start-up plus a small cost per case. Move k, the cases run before the first failure, and compare what the
  cost model promised with what the fitted clock gives. The takeaway is in text above it, so the slider only
  lets you check it.
*/

const pct = (v: number) => `${(v * 100).toFixed(1)}%`;
const ms = (v: number) => `${v.toFixed(1)} ms`;

export function CostModel({ fit, measured }: { fit: Fit; measured: number }) {
  const [k, setK] = useState(20);
  const id = useId();
  const modelled = modelledSaving(k);
  const fitted = fittedSaving(k, fit);
  const full = fit.fixedMs + fit.perCaseMs * CASES_FULL;
  const early = fit.fixedMs + fit.perCaseMs * k;
  const share = (v: number) => ({ "--w": `${(v / full) * 100}%` }) as CSSProperties;

  return (
    <figure className={s.instrument} data-unfold>
      <div className={s.control}>
        <label htmlFor={`${id}-k`} className={s.controlLabel}>
          Cases run before the first failure, <i>k</i>
        </label>
        <input
          id={`${id}-k`}
          type="range"
          min={1}
          max={CASES_FULL}
          step={1}
          value={k}
          onChange={(e) => setK(Number(e.target.value))}
          aria-valuetext={`k = ${k} of ${CASES_FULL}: the model promised ${pct(modelled)}, the fitted clock gives ${pct(fitted)}`}
          className={s.range}
        />
        <output htmlFor={`${id}-k`} className={s.kOut}>
          k = {k} <span className={s.of}>of {CASES_FULL}</span>
        </output>
      </div>

      <div className={s.chart} role="group" aria-label="Saving at this k">
        <div className={s.row}>
          <span className={s.key}>
            Model promised
            <span className={s.keySub}>charge per case run</span>
          </span>
          <span className={s.track}>
            <span className={`${s.bar} ${s.live}`} data-kind="modelled" data-extend style={{ "--w": `${modelled * 100}%` } as CSSProperties} />
          </span>
          <span className={s.val}>{pct(modelled)}</span>
        </div>
        <div className={s.row}>
          <span className={s.key}>
            Clock gives
            <span className={s.keySub}>fitted from timings</span>
          </span>
          <span className={s.track}>
            <span className={`${s.bar} ${s.live}`} data-kind="accent" data-extend style={{ "--w": `${fitted * 100}%`, "--i": 1 } as CSSProperties} />
          </span>
          <span className={`${s.val} ${s.valAccent}`}>{pct(fitted)}</span>
        </div>
      </div>

      <div className={s.budget}>
        <p className={s.budgetTitle}>
          Where one verification&apos;s time goes, stopping at k = {k}
        </p>
        <div className={s.stack} aria-hidden="true">
          <span className={s.seg} data-seg="fixed" style={share(fit.fixedMs)} />
          <span className={s.seg} data-seg="run" style={share(fit.perCaseMs * k)} />
          <span className={s.seg} data-seg="saved" style={share(full - early)} />
        </div>
        <dl className={s.legend}>
          <div>
            <dt>
              <span className={s.swatch} data-seg="fixed" /> Fixed start-up
            </dt>
            <dd>{ms(fit.fixedMs)}</dd>
          </div>
          <div>
            <dt>
              <span className={s.swatch} data-seg="run" /> {k} cases run
            </dt>
            <dd>{ms(fit.perCaseMs * k)}</dd>
          </div>
          <div>
            <dt>
              <span className={s.swatch} data-seg="saved" /> Saved by stopping
            </dt>
            <dd>{ms(full - early)}</dd>
          </div>
        </dl>
      </div>

      <figcaption className={s.diagramCap}>
        Fitted model: {fit.fixedMs} ms fixed + {fit.perCaseMs} ms per case, of {CASES_FULL} cases. The measured
        saving across all failing candidates was {pct(measured)}.
      </figcaption>
    </figure>
  );
}
