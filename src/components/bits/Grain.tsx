import s from "./bits.module.css";

/* Film grain over the whole page, after React Bits' Noise: an SVG turbulence tile, stepped a few times a second. Still with reduced motion. */
export function Grain() {
  return <div className={s.grain} aria-hidden="true" />;
}
