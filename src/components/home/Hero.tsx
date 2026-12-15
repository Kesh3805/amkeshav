"use client";

import Link from "next/link";
import { useRef } from "react";
import { Magnetic } from "@/components/kit/Magnetic";
import { Marquee } from "@/components/kit/Marquee";
import { TextLoop } from "@/components/kit/TextLoop";
import { Field, type FieldDrive } from "@/components/webgl/Field";
import { DESKTOP_MOTION, gsap, MOTION_OK, SplitText, useGSAP } from "@/lib/gsap";
import s from "./Hero.module.css";

/*
  The opening. A night sheet of contour lines in WebGL, one of them hot: straight above it, turbulent below, the way
  the title reads. On load the title rises out of its mask; as you scroll, the two lines of the title part, the
  field is pulled straight, and the paper of the next chapter slides up over it.

  Everything here is in the markup finished. Reduced motion gets a still frame and no pin; no WebGL gets the same
  lines drawn in CSS.
*/
export function Hero({ latest, email, stack, loop }: { latest: string; email: string; stack: string[]; loop: string[] }) {
  const root = useRef<HTMLElement>(null);
  const drive = useRef<FieldDrive>({ order: 0 });

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      const q = gsap.utils.selector(root);

      mm.add(MOTION_OK, () => {
        let split: SplitText | undefined;
        const intro = gsap.timeline({ defaults: { ease: "expo.out" } });
        document.fonts.ready.then(() => {
          const title = q("[data-hero-title]")[0];
          if (!title?.isConnected) return;
          split = SplitText.create(q("[data-hero-line]"), { type: "lines,words,chars", mask: "lines", linesClass: "split-line" });
          intro
            .from(split.chars, { yPercent: 115, duration: 1.3, stagger: 0.022, onComplete: () => split?.revert() }, 0.1)
            .from(q("[data-hero-rise]"), { y: 28, opacity: 0, duration: 1.1, stagger: 0.08 }, 0.55);
        });
        return () => {
          intro.kill();
          split?.revert();
        };
      });

      // The scroll chapter, wide screens only: pin the opening while the next section slides over it.
      mm.add(DESKTOP_MOTION, () => {
        const tl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: {
            trigger: root.current,
            start: "top top",
            end: "bottom top",
            scrub: 0.8,
            pin: true,
            pinSpacing: false,
          },
        });
        tl.to(drive.current, { order: 1 }, 0)
          .to(q("[data-hero-line='a']"), { xPercent: -14, opacity: 0.15, filter: "blur(6px)" }, 0)
          .to(q("[data-hero-line='b']"), { xPercent: 12, opacity: 0.15, filter: "blur(6px)" }, 0)
          .to(q("[data-hero-fade]"), { y: -60, opacity: 0 }, 0)
          .to(q("[data-hero-field]"), { scale: 1.08, opacity: 0.55 }, 0);
        return () => {
          drive.current.order = 0;
        };
      });

      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section ref={root} id="top" className={s.hero} aria-labelledby="hero-title" data-surface="night">
      <div className={s.fieldWrap} data-hero-field>
        <Field variant="hero" drive={drive} />
      </div>

      <div className={`wrap ${s.inner}`}>
        <div className={s.top} data-hero-fade>
          <Link href="/work/frontier/" className={s.island} data-hero-rise>
            <span aria-hidden="true" className={s.pulse} />
            <span className={s.islandKey}>Latest</span>
            <span className={s.islandText}>FRONTIER: {latest}</span>
            <span aria-hidden="true">→</span>
          </Link>
          <p className={s.role} data-hero-rise>
            Backend engineer
            <br />
            C1X Inc. · Ostrium Labs
          </p>
        </div>

        <h1 id="hero-title" className={s.title} data-hero-title>
          <span className={s.line} data-hero-line="a">
            Has to be right.
          </span>{" "}
          <span className={`${s.line} ${s.lineAlt}`} data-hero-line="b">
            Allowed to be wrong.
          </span>
        </h1>

        <div className={s.foot} data-hero-fade>
          <p className={s.loop} data-hero-rise>
            Keshav builds <TextLoop items={loop} className={s.loopWord} />
          </p>
          <div className={s.actions} data-hero-rise>
            <Magnetic>
              <a href="#work" className={s.primary} data-cursor="Scroll">
                See the work <span aria-hidden="true">↓</span>
              </a>
            </Magnetic>
            <Magnetic>
              <a href={`mailto:${email}`} className={s.ghost} data-cursor="Email">
                Write to me
              </a>
            </Magnetic>
          </div>
        </div>
      </div>

      <div className={s.stack} data-hero-fade>
        <Marquee
          label="Tools I have shipped with"
          items={stack.map((t) => (
            <span key={t} className={s.chip}>
              {t}
            </span>
          ))}
        />
      </div>
    </section>
  );
}
