"use client";

import { useState } from "react";
import { createAnswer, rowsOf } from "@parergon/react/headless";
import { readResult } from "@parergon/react/describe";
import s from "./Home.module.css";

const quarter = readResult([
  { month: "April", revenue: 471000 },
  { month: "May", revenue: 489000 },
  { month: "June", revenue: 522000 },
]);
const usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });

// Parergon binds the tool rows. The host owns the selection and the sum.
function Sales({ rows }: { rows: { month: string; revenue: number }[] }) {
  const [excluded, setExcluded] = useState<string[]>([]);
  const total = rows.reduce((n, r) => (excluded.includes(r.month) ? n : n + r.revenue), 0);
  const peak = Math.max(...rows.map((r) => r.revenue));
  return (
    <div className={s.sales}>
      <div className={s.titleRow}>
        <span>Q2 revenue</span>
        <span>Sample data · USD</span>
      </div>
      <output aria-label="Selected revenue">{usd.format(total)}</output>
      {rows.map(({ month, revenue }) => {
        const include = !excluded.includes(month);
        return (
          <label key={month}>
            <input
              type="checkbox"
              checked={include}
              onChange={() => setExcluded(include ? [...excluded, month] : excluded.filter((m) => m !== month))}
            />
            {month}
            <span className={s.bar}>
              <i style={{ width: `${(100 * revenue) / peak}%` }} />
            </span>
            {usd.format(revenue)}
          </label>
        );
      })}
      <p>Toggle a month to recalculate the total.</p>
    </div>
  );
}
const Answer = createAnswer({
  components: {
    Table: ({ props }) => (
      <Sales rows={rowsOf(props.rows).map((r) => ({ month: String(r.month), revenue: Number(r.revenue) }))} />
    ),
  },
});
export function Revenue() {
  return (
    <div className={s.revenue}>
      <div className={s.prompt}>What was our revenue in Q2?</div>
      <Answer data={quarter.data} descriptors={quarter.descriptors} />
    </div>
  );
}
