"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState, type CSSProperties, type MouseEvent } from "react";
import { gsap } from "@/lib/gsap";
import s from "./FloorPlan.module.css";

export type Room = { id: string; n: number; name: string; count: number };

/*
  The exhibition's floor plan: four rooms walked in order, with door gaps between them. On the entrance wall it is
  the navigation. In the header, on the homepage, a small copy follows the visitor and lights the room in view.
  Geometry in a 600 × 360 plan; walls are drawn with their door gaps left open.
*/
const geometry: Record<string, { x: number; y: number; w: number; h: number }> = {
  production: { x: 0, y: 0, w: 260, h: 200 },
  "open-source": { x: 260, y: 0, w: 340, h: 120 },
  research: { x: 260, y: 120, w: 340, h: 240 },
  independent: { x: 0, y: 200, w: 260, h: 160 },
};

const walls = [
  "M0 80 V0 H600 V360 H0 V130", // outer, with the entrance on the left
  "M260 0 V40 M260 80 V250 M260 290 V360", // production | open source, independent | research
  "M0 200 H100 M150 200 H260", // production | independent
  "M260 120 H400 M450 120 H600", // open source | research
];

const works = (n: number) => `${n} ${n === 1 ? "work" : "works"}`;

/**
  Walking into a room: the room's floor on the plan grows into a plaster wall that fills the screen, with the
  room's number and name lettered on it; behind it the page moves to the room, and the wall lifts away. Without
  motion the link is a plain jump to the section.
*/
function walkInto(e: MouseEvent<HTMLAnchorElement>, r: Room) {
  if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const target = document.getElementById(r.id);
  const floor = e.currentTarget;
  if (!target) return;
  e.preventDefault();

  const b = floor.getBoundingClientRect();
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const from = `inset(${b.top}px ${vw - b.right}px ${vh - b.bottom}px ${b.left}px)`;

  const wall = document.createElement("div");
  wall.className = s.door;
  wall.setAttribute("aria-hidden", "true");
  wall.innerHTML = `<div class="wrap ${s.doorInner}"><span class="${s.doorNo}">${r.n}</span><span class="${s.doorName}">${r.name}</span></div>`;
  wall.style.clipPath = from;
  document.body.appendChild(wall);
  const heading = target.querySelector<HTMLElement>("h2");

  gsap
    .timeline({ onComplete: () => wall.remove() })
    .to(wall, { clipPath: "inset(0px 0px 0px 0px)", duration: 0.62, ease: "power3.inOut" })
    .fromTo(wall.firstElementChild, { opacity: 0, "--w": 62 }, { opacity: 1, "--w": 125, duration: 0.5, ease: "power2.out" }, 0.28)
    .add(() => {
      history.pushState(null, "", `#${r.id}`);
      target.scrollIntoView({ block: "start", behavior: "instant" });
      heading?.focus({ preventScroll: true });
    })
    .to(wall, { clipPath: "inset(0px 0px 100% 0px)", duration: 0.7, ease: "power3.inOut" }, "+=0.18");
}

/* The plan's frame: the viewBox the walls are drawn in, so the HTML rooms can sit on the same grid. */
const frame = { x: -44, y: -12, w: 668, h: 384 };
const pct = (n: number) => `${(n * 100).toFixed(4)}%`;

/**
  The entrance wall's plan: each room is a door into its section of the page. The rooms are ordinary links laid
  over the drawing, so they take a click, a tap or a key like any other link; the walls are drawn on top and let
  the pointer through.
*/
export function FloorPlan({ rooms }: { rooms: Room[] }) {
  return (
    <nav aria-label="Floor plan" className={s.entrance}>
      <div className={s.plan}>
        {rooms.map((r) => {
          const g = geometry[r.id];
          const place: CSSProperties = {
            left: pct((g.x - frame.x) / frame.w),
            top: pct((g.y - frame.y) / frame.h),
            width: pct(g.w / frame.w),
            height: pct(g.h / frame.h),
          };
          return (
            <a
              key={r.id}
              href={`#${r.id}`}
              className={s.room}
              style={place}
              aria-label={`Room ${r.n}, ${r.name}: ${works(r.count)}`}
              onClick={(e) => walkInto(e, r)}
            >
              <span className={s.num}>{r.n}</span>
              <span className={s.name}>{r.name}</span>
              <span className={s.count}>{works(r.count)}</span>
            </a>
          );
        })}
        <svg
          viewBox={`${frame.x} ${frame.y} ${frame.w} ${frame.h}`}
          className={s.svg}
          aria-hidden="true"
          focusable="false"
        >
          {walls.map((d, i) => (
            <path key={d} d={d} className={s.wall} pathLength={1} style={{ "--i": i } as CSSProperties} />
          ))}
          <path d="M-34 92 L-12 105 L-34 118 Z" className={s.arrow} />
        </svg>
      </div>
      <p className={s.caption}>Floor plan. The entrance is on the left; the rooms run in order.</p>
    </nav>
  );
}

/**
  "You are here": the plan in miniature beside the name in the header, on the homepage only, once the visitor is
  past the entrance. It reads the rooms from the page (section[data-room]) and lights the one in view.
*/
export function YouAreHere() {
  const pathname = usePathname();
  const [rooms, setRooms] = useState<{ id: string; name: string }[]>([]);
  const [current, setCurrent] = useState<string | null>(null);

  useEffect(() => {
    const sections = Array.from(document.querySelectorAll<HTMLElement>("section[data-room]"));
    const found = sections.map((el) => ({ id: el.id, name: el.dataset.room ?? el.id }));
    const update = () => {
      setRooms(found);
      const mid = window.innerHeight * 0.45;
      let at: string | null = null;
      for (const el of sections) {
        const r = el.getBoundingClientRect();
        if (r.top <= mid && r.bottom > mid) at = el.id;
      }
      setCurrent(at);
    };
    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(update);
    };
    // The first reading also waits a frame, so a page without rooms leaves the header untouched.
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [pathname]);

  if (!rooms.length) return null;
  const room = rooms.find((r) => r.id === current);
  return (
    <a href={room ? `#${room.id}` : "#entrance"} className={s.here} data-shown={room ? "" : undefined} tabIndex={room ? 0 : -1} aria-hidden={room ? undefined : true}>
      <svg viewBox="-10 -10 620 380" className={s.hereSvg} aria-hidden="true">
        {rooms.map((r) => {
          const g = geometry[r.id];
          return g ? <rect key={r.id} x={g.x} y={g.y} width={g.w} height={g.h} className={s.hereRoom} data-lit={r.id === current || undefined} /> : null;
        })}
        {walls.map((d) => (
          <path key={d} d={d} className={s.hereWall} />
        ))}
      </svg>
      <span className={s.hereName}>
        <span className="sr-only">You are in </span>
        {room?.name ?? ""}
      </span>
    </a>
  );
}
