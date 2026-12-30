"use client";

import { useState } from "react";
import s from "./Home.module.css";

// Exploded view of the GST read path. Only the middle layer changes.
function Layer({ y, active, level }: { y: number; active: boolean; level: number }) {
  return (
    <g transform={`translate(0 ${y})`} strokeLinejoin="round" stroke={active ? "#ff722e" : "#88888a"}>
      <path d="M75 0 243 78 411 0 V18 L243 96 75 18Z" fill={active ? "#b13509" : "#202123"} />
      <path d="M243 78 411 0 V18 L243 96Z" fill={active ? "#7e2404" : "#0f1011"} />
      <path d="M75 0 243 -78 411 0 243 78Z" fill={active ? "#ff6022" : "#171819"} />
      <g transform="matrix(1 .464 -1 .464 243 -78)" stroke={active ? "#822909" : "#6e7073"} fill="none">
        <rect x="8" y="8" width="152" height="152" rx="4" />
        {level === 0 ? (
          <>
            <rect x="27" y="26" width="114" height="116" rx="4" stroke="#ddd" />
            <path d="M27 44H141M38 55H76V131H38ZM86 55H130V85H86ZM86 95H130V131H86Z" />
            <path d="M44 118V96H50V118ZM54 118V87H60V118ZM64 118V72H70V118Z" fill="#ff6022" stroke="none" />
            <path d="M91 77L100 65 108 71 125 60M92 105H123M92 113H123M92 121H108" stroke="#f5f4f0" />
            {[38, 46, 54].map((x) => (
              <circle key={x} cx={x} cy="35" r="2" fill="#eee" />
            ))}
          </>
        ) : (
          <>
            {Array.from({ length: 13 }, (_, i) => (
              <path key={i} d={`M${24 + 10 * i} 12v144 M12 ${24 + 10 * i}h144`} opacity=".45" />
            ))}
            {level === 1 && (
              <g fill={active ? "#0b0b0c" : "#ff6022"} stroke="none">
                {active ? (
                  <rect x="23" y="104" width="122" height="14" />
                ) : (
                  [23, 89].map((x) => <rect key={x} x={x} y="78" width="56" height="57" />)
                )}
              </g>
            )}
          </>
        )}
      </g>
      {Array.from({ length: 20 }, (_, i) => (
        <path key={i} d={`M${272 + 6 * i} ${70 - 2.79 * i}v9`} stroke={active ? "#ff8e52" : "#999"} />
      ))}
      {[0, 1, 2].map((i) => (
        <circle
          key={i}
          cx={91 + i * 9}
          cy={16 + i * 4.18}
          r="2"
          stroke="none"
          fill={active ? "#171819" : "#ff6022"}
        />
      ))}
    </g>
  );
}

export function ReadPath() {
  const [after, setAfter] = useState(true);
  return (
    <figure className={s.diagram}>
      <svg viewBox="0 0 500 373" aria-hidden="true">
        <defs>
          <pattern id="grid" patternUnits="userSpaceOnUse" width="48" height="22.3">
            <path d="M0 0 48 22.3M0 22.3 48 0" stroke="#49494c" opacity=".5" strokeWidth=".7" />
          </pattern>
          <radialGradient id="falloff">
            <stop offset="40%" stopColor="white" />
            <stop offset="100%" stopColor="white" stopOpacity="0" />
          </radialGradient>
          <mask id="edge">
            <rect width="500" height="373" fill="url(#falloff)" />
          </mask>
        </defs>
        <rect width="500" height="373" mask="url(#edge)" fill="url(#grid)" />
        <path d="M75 86V263 M411 86V263 M243 5V360" stroke="#888" strokeDasharray="3 5" />
        <Layer level={2} y={267} active={false} />
        <Layer level={1} y={179} active={after} />
        <Layer level={0} y={91} active={false} />
        <g stroke="#b4b3b2" fill="none">
          <path d="M340 61l32 -29h91M340 192l35 -31h108M150 304l-38 34H14" />
        </g>
        <g fontSize="15" fontFamily="var(--mono)" fill="#f5f4f0">
          <text x="375" y="24">
            Dashboard
          </text>
          <text x="375" y="153">
            {after ? "Indexed row" : "Two sources"}
          </text>
          <text x="14" y="329">
            GST returns
          </text>
        </g>
      </svg>
      <figcaption>
        <div role="group" aria-label="GST query comparison">
          {["Before", "After"].map((label, i) => (
            <button key={label} aria-pressed={after === Boolean(i)} onClick={() => setAfter(Boolean(i))}>
              {label}
            </button>
          ))}
        </div>
        <div aria-live="polite">
          <b>{after ? "<15 ms" : "3,000+ ms"}</b> GST status read at peak
        </div>
      </figcaption>
    </figure>
  );
}
