import trace from "../../../content/research/data/cs-flagship-trace.json";
import s from "./Home.module.css";

/** Confidence in one belief over a week, from the recorded flagship trace. */
const start = Date.parse("2026-06-01T00:00:00Z");
const x = (iso: string) => 20 + ((Date.parse(iso) - start) / 864e5) * 62;
const y = (confidence: number) => 150 - confidence * 120;

export function Belief() {
  const [first, disputed, retracted] = trace.revisions;
  return (
    <figure className={s.belief}>
      <svg
        viewBox="0 0 560 200"
        role="img"
        aria-label="Confidence that Friday deploys are safe: 0.85 until an incident on Friday 5 June, then 0.2, and retracted on Monday 8 June."
      >
        <path className={s.axis} d="M20 150H540" />
        <path
          className={s.step}
          d={`M${x(first.from)} ${y(first.confidence)}H${x(disputed.from)}V${y(disputed.confidence)}H${x(retracted.from)}`}
        />
        <circle cx={x(trace.decidedAt)} cy={y(first.confidence)} r="6" />
        <circle cx={x(retracted.from)} cy={y(retracted.confidence)} r="6" />
        <text x={x(first.from)} y={y(first.confidence) - 12}>
          Confidence 0.85
        </text>
        <text x={x(trace.decidedAt) + 14} y={y(first.confidence) + 5}>
          Friday 14:00, agent deploys
        </text>
        <text x={x(disputed.from) + 14} y={y(0.45)}>
          16:30, incident report
        </text>
        <text x={x(retracted.from)} y="178" textAnchor="middle">
          Monday, replay says hold
        </text>
        <text x="20" y="178">
          Mon 1 Jun
        </text>
      </svg>
    </figure>
  );
}
