"use client";

import Link from "next/link";
import { useRef } from "react";
import { Magnetic } from "@/components/kit/Magnetic";
import type { State } from "@/components/exhibition/Specimens";
import { Torsion, type TorsionDrive } from "@/components/webgl/Torsion";
import { DESKTOP_MOTION, gsap, MOTION_OK, SplitText, useGSAP } from "@/lib/gsap";
import s from "./Hero.module.css";

const NAME = "Keshav";
/** The full stop's side, in em of the name. Kept in step with .stop in Hero.module.css. */
const STOP_EM = 0.2;

/*
  The opening. The name across the top like a masthead, set in Archivo's widest cut and finished with the site's
  hot square as its full stop. Behind it a wall of steel blades in WebGL, one per registered experiment, with a hot
  strip run exactly between the two lines of the title: flush above it, free to twist below, the way the title
  reads. Each half of the title stands beside what it means, mirrored across that strip: the production work above,
  the experiments below.

  On load the name opens out of its condensed cut letter by letter while a caret rides at its end, blinks twice
  and settles into the square; the title rises out of its mask. A mouse thins the letters it passes over, the
  way the second line of the title is set light. As you scroll, the name lifts away, the two lines of the title
  part, the wall closes except for the experiments that failed, and the paper of the next chapter slides up over it.

  Everything here is in the markup finished. Reduced motion gets a still frame and no pin; no WebGL gets the wall
  closed, drawn in CSS, with the strip in the same place.
*/
export function Hero({ states }: { states: State[] }) {
  const failed = states.filter((x) => x === "failed").length;
  const root = useRef<HTMLElement>(null);
  const drive = useRef<TorsionDrive>({ order: 0, open: 1, seam: 0.43 });

  useGSAP(
    () => {
      const hero = root.current;
      if (!hero) return;
      const q = gsap.utils.selector(root);
      const masthead = q("[data-hero-masthead]")[0] as HTMLElement | undefined;
      const name = q("[data-hero-name]")[0] as HTMLElement | undefined;
      const letters = q("[data-name-letters]")[0] as HTMLElement | undefined;
      const stopEl = q("[data-name-stop]")[0] as HTMLElement | undefined;
      const field = q("[data-hero-field]")[0] as HTMLElement | undefined;
      const [lineA, lineB] = q("[data-hero-line]") as HTMLElement[];

      // The name fills its measure exactly: read the word's width per em once the face is in, and let CSS size
      // it. The full stop is counted at its finished size, whatever the intro has it doing.
      const fit = () => {
        if (!masthead || !letters || !stopEl) return;
        const px = parseFloat(getComputedStyle(letters).fontSize);
        const w = letters.scrollWidth - stopEl.offsetWidth;
        if (px > 0 && w > 0) masthead.style.setProperty("--ratio", (w / px + STOP_EM).toFixed(4));
      };

      // The hot strip runs between the two halves of the title, wherever the layout puts them. On a narrow
      // screen the first half's note sits under its line, so the note's foot is the edge to clear. Offsets, not
      // rects: the intro and the scroll chapter move these boxes, and the line must not move with them.
      const noteA = q("[data-hero-note=a]")[0] as HTMLElement | undefined;
      const statement = q("[data-hero-statement]")[0] as HTMLElement | undefined;
      const seam = () => {
        if (!lineA || !lineB || !statement) return;
        const h = hero.getBoundingClientRect();
        if (h.height <= 0) return;
        const foot = (el: HTMLElement) => el.offsetTop + el.offsetHeight;
        const above = Math.max(foot(lineA), noteA ? foot(noteA) : 0);
        const mid = statement.getBoundingClientRect().top - h.top + (above + lineB.offsetTop) / 2;
        const top = Math.min(0.92, Math.max(0.08, mid / h.height));
        drive.current.seam = 1 - top;
        q("[data-torsion]")[0]?.dispatchEvent(new Event("seam"));
        field?.style.setProperty("--seam-top", `${(top * 100).toFixed(2)}%`);
      };

      document.fonts.ready.then(() => {
        if (!hero.isConnected) return;
        fit();
        seam();
      });
      seam();
      const ro = new ResizeObserver(seam);
      ro.observe(hero);

      const mm = gsap.matchMedia();

      mm.add(MOTION_OK, () => {
        let split: SplitText | undefined;
        let live = true;
        const chars = q("[data-ch]");
        const intro = gsap.timeline({ defaults: { ease: "expo.out" }, paused: true });

        // The wall stands closed until the title is up, then the blades turn.
        drive.current.open = 0;

        // CSS holds the letters below their mask until this runs (see .ch); then they open from the condensed cut.
        document.fonts.ready.then(() => {
          if (!live || !hero.isConnected) return;
          split = SplitText.create(q("[data-hero-line]"), { type: "lines,words,chars", mask: "lines", linesClass: "split-line" });
          intro
            .fromTo(chars, { "--rise": "108%" }, { "--rise": "0%", duration: 1.25, stagger: 0.07 }, 0.05)
            .fromTo(chars, { "--w": 62 }, { "--w": 125, duration: 1.7, stagger: 0.07, ease: "expo.inOut" }, 0.05)
            .from(q("[data-hero-rule]"), { scaleX: 0, duration: 1.6, ease: "expo.inOut" }, 0.25)
            .to(stopEl ?? [], { opacity: 0, duration: 0.01, repeat: 3, yoyo: true, repeatDelay: 0.32 }, 1.35)
            .to(stopEl ?? [], { width: `${STOP_EM}em`, height: `${STOP_EM}em`, duration: 0.7, ease: "back.out(2.4)" }, ">0.2")
            .from(split.chars, { yPercent: 140, duration: 1.3, stagger: 0.018, onComplete: () => split?.revert() }, 0.45)
            .to(drive.current, { open: 1, duration: 2.6, ease: "expo.inOut" }, 0.5)
            .from(q("[data-hero-rise]"), { y: 28, opacity: 0, duration: 1.1, stagger: 0.08 }, 0.8)
            .play();
        });

        // A mouse thins the letters it passes: weight 800 eases towards 240 under the pointer, back as it leaves.
        const fine = window.matchMedia("(pointer: fine)").matches;
        let raf = 0;
        const mouse = { x: -9999, y: -9999 };
        const now = chars.map(() => 800);
        const tick = () => {
          raf = 0;
          if (intro.isActive()) return void (raf = requestAnimationFrame(tick));
          const reach = Math.max(parseFloat(getComputedStyle(letters ?? hero).fontSize) * 1.1, 120);
          let moving = false;
          chars.forEach((c, i) => {
            const r = c.getBoundingClientRect();
            const d = Math.hypot(mouse.x - (r.left + r.width / 2), mouse.y - (r.top + r.height / 2));
            const k = Math.max(0, 1 - d / reach);
            const target = 800 - 560 * k * k * (3 - 2 * k);
            now[i] += (target - now[i]) * 0.16;
            if (Math.abs(target - now[i]) > 0.5) moving = true;
            c.style.setProperty("--g", now[i].toFixed(0));
          });
          if (moving) raf = requestAnimationFrame(tick);
        };
        const onMove = (e: PointerEvent) => {
          if (e.pointerType !== "mouse") return;
          mouse.x = e.clientX;
          mouse.y = e.clientY;
          if (!raf) raf = requestAnimationFrame(tick);
        };
        const onLeave = () => {
          mouse.x = mouse.y = -9999;
          if (!raf) raf = requestAnimationFrame(tick);
        };
        if (fine) {
          hero.addEventListener("pointermove", onMove, { passive: true });
          hero.addEventListener("pointerleave", onLeave);
        }

        return () => {
          live = false;
          intro.kill();
          drive.current.open = 1;
          split?.revert();
          cancelAnimationFrame(raf);
          hero.removeEventListener("pointermove", onMove);
          hero.removeEventListener("pointerleave", onLeave);
          chars.forEach((c) => {
            c.style.removeProperty("--g");
            c.style.removeProperty("--w");
            c.style.removeProperty("--rise");
          });
          stopEl?.style.removeProperty("width");
          stopEl?.style.removeProperty("height");
          stopEl?.style.removeProperty("opacity");
        };
      });

      // The scroll chapter, wide screens only: pin the opening while the next section slides over it.
      mm.add(DESKTOP_MOTION, () => {
        const tl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: {
            trigger: hero,
            start: "top top",
            end: "bottom top",
            scrub: 0.8,
            pin: true,
            pinSpacing: false,
            // The header takes the name back once the masthead has lifted away.
            onUpdate: (self) => {
              if (name) name.dataset.gone = self.progress > 0.16 ? "1" : "";
            },
          },
        });
        // The wall closes first, while the paper has yet to cover it.
        tl.to(drive.current, { order: 1, duration: 0.2 }, 0)
          // The glyphs, not the letters: the letters' own rise is a CSS translate that GSAP must not take over.
          .to(q("[data-glyph]"), { yPercent: -70, opacity: 0, stagger: 0.035, duration: 0.3 }, 0)
          .to(stopEl ?? [], { scale: 0, duration: 0.2 }, 0.12)
          .to(q("[data-hero-rule]"), { scaleX: 0, transformOrigin: "100% 50%", duration: 0.35 }, 0)
          .to(q("[data-hero-role]"), { y: -30, opacity: 0, duration: 0.3 }, 0)
          .to(lineA ?? [], { xPercent: -14, opacity: 0.15, filter: "blur(6px)", duration: 0.5 }, 0)
          .to(lineB ?? [], { xPercent: 12, opacity: 0.15, filter: "blur(6px)", duration: 0.5 }, 0)
          .to(q("[data-hero-fade]"), { y: -60, opacity: 0, duration: 0.5 }, 0)
          .to(q("[data-hero-field]"), { scale: 1.08, opacity: 0.55, duration: 0.5 }, 0);
        return () => {
          drive.current.order = 0;
          if (name) name.dataset.gone = "";
        };
      });

      return () => {
        ro.disconnect();
        mm.revert();
      };
    },
    { scope: root },
  );

  return (
    <section ref={root} id="top" className={s.hero} aria-labelledby="hero-title" data-surface="night">
      <div className={s.fieldWrap} data-hero-field>
        <Torsion states={states} drive={drive} />
      </div>

      <div className={`wrap ${s.inner}`}>
        <div className={s.masthead} data-hero-masthead>
          <p className={s.name} data-hero-name>
            <span className="sr-only">{NAME}</span>
            <span className={s.letters} aria-hidden="true" data-name-letters>
              {[...NAME].map((c, i) => (
                <span key={i} className={s.ch} data-ch>
                  <span className={s.glyph} data-glyph>
                    {c}
                  </span>
                </span>
              ))}
              <span className={s.stop} data-name-stop />
            </span>
          </p>
          <span className={s.rule} aria-hidden="true" data-hero-rule />
          <p className={s.role} data-hero-role>
            <span className={s.roleLine} data-hero-rise>
              Backend engineer
            </span>{" "}
            <span className={s.roleLine} data-hero-rise>
              C1X Inc. · Ostrium Labs
            </span>
          </p>
        </div>

        <div className={s.statement} data-hero-statement>
          <h1 id="hero-title" className={s.title} data-hero-title>
            <span className={s.line} data-hero-line="a">
              Has to be right.
            </span>{" "}
            <span className={`${s.line} ${s.lineAlt}`} data-hero-line="b">
              Allowed to be wrong.
            </span>
          </h1>
          <div className={s.note} data-hero-note="a" data-hero-fade>
            <p data-hero-rise>
              The backend systems I build at C1X. Right now that’s{" "}
              <Link href="/work/gst-platform/">GST filing for accounting firms</Link>.
            </p>
          </div>
          <div className={`${s.note} ${s.noteAlt}`} data-hero-note="b" data-hero-fade>
            <p data-hero-rise>
              The experiments I run on my own time. {states.length} registered so far, {failed} failed, and{" "}
              <Link href="/research/">every one is on the record</Link>.
            </p>
          </div>
        </div>

        <div className={s.foot} data-hero-fade>
          <div className={s.actions} data-hero-rise>
            <Magnetic>
              <a href="#work" className={s.primary} data-cursor="Scroll">
                See the work <span aria-hidden="true">↓</span>
              </a>
            </Magnetic>
          </div>
        </div>
      </div>
    </section>
  );
}
