import { ExternalArrow } from "@/components/chrome/ExternalArrow";
import Link from "next/link";
import { experience, site } from "@/lib/site";
import { getWork, getWorkBySlug } from "@/lib/content";
import { ReadPath } from "./ReadPath";
import { Revenue } from "./Revenue";
import { Comparison, OrderBook, Redemption, Replay } from "./Simulations";
import s from "./Home.module.css";

function Links({ slug }: { slug: string }) {
  const project = getWorkBySlug(slug)!;
  const github = project.links.find((l) => l.href.startsWith("https://github.com/"));
  return (
    <div className={s.links}>
      <Link href={`/work/${slug}/`}>Read case study →</Link>
      {github && (
        <a href={github.href}>
          GitHub <ExternalArrow />
        </a>
      )}
    </div>
  );
}

export function Home() {
  return (
    <>
      <section id="top" className={s.hero} data-surface="night">
        <div className={`wrap ${s.split}`}>
          <div>
            <div className={s.kicker}>Software engineer &nbsp; / &nbsp; India</div>
            <h1 data-hero-name>
              Keshav<span>.</span>
            </h1>
            <p className={s.lead}>I build backend systems and infrastructure for AI.</p>
            <p className={s.bio}>
              At C1X, I work on GST filing for accounting firms. I also build open-source tools for inspecting what
              AI agents remember and how they answer.
            </p>
            <div className={s.links}>
              <a className={s.cta} href="#work">
                Projects ↓
              </a>
              <Link href="/resume/">Résumé</Link>
              <a href={site.github}>
                GitHub <ExternalArrow />
              </a>
            </div>
          </div>
          <ReadPath />
        </div>
      </section>
      <div className={s.paper} data-surface="paper">
        <section id="work" className={`wrap ${s.split} ${s.feature}`}>
          <div>
            <p className={s.kicker}>Featured project &nbsp; / &nbsp; Public alpha</p>
            <h2>Parergon</h2>
            <p className={s.subtitle}>What if you could edit an AI answer without asking again?</p>
            <p>
              I built a React and Angular SDK that turns tool results into interactive charts, tables and forms.
              With June excluded, the total drops to $960,000. The app recalculates it locally without another model
              call.
            </p>
            <Links slug="parergon" />
          </div>
          <Revenue />
        </section>
        <div className="wrap">
          <section id="index" className={s.section}>
            <div className={s.titleRow}>
              <h2>Production systems</h2>
              <span>C1X Inc.</span>
            </div>
            <div className={s.pair}>
              <article>
                <div className={s.kicker}>GST platform · PostgreSQL</div>
                <h3>From 3,000+ ms to under 15 ms at filing time</h3>
                <p>
                  Every dashboard read used to recompute filing status from two returns. I moved the calculation to
                  the write path. A periodic check repairs missed updates.
                </p>
                <Links slug="gst-platform" />
                <div className={s.lab}>
                  <div className={s.titleRow}>
                    Production query <span>Peak load</span>
                  </div>
                  <div className={s.compare}>
                    Before
                    <span className={s.bar}>
                      <i style={{ width: "100%" }} />
                    </span>
                    3,000+ ms
                  </div>
                  <div className={s.compare}>
                    After
                    <span className={s.bar}>
                      <i style={{ width: "0.5%" }} />
                    </span>
                    &lt;15 ms
                  </div>
                  <p>One indexed lookup per client and period.</p>
                </div>
              </article>
              <article>
                <div className={s.kicker}>QR campaigns · MySQL</div>
                <h3>Who gets the last item when everyone scans at once?</h3>
                <p>
                  I built a redemption path that checks inventory and applies an atomic decrement under a lock. Try
                  a simulated race for the last item.
                </p>
                <Links slug="questqr" />
                <Redemption />
              </article>
            </div>
          </section>
          <section className={s.section}>
            <div className={s.titleRow}>
              <h2>Systems projects</h2>
              <Link href="/work/">All {getWork().length} projects →</Link>
            </div>
            <div className={s.trio}>
              <article>
                <div className={s.kicker}>Rust · Experimental</div>
                <h3>Cognitive Substrate</h3>
                <p>
                  An agent memory store that can replay a decision with the evidence it had at the time. See what
                  changes after a deployment freeze.
                </p>
                <Links slug="cognitive-substrate" />
                <Replay />
              </article>
              <article>
                <div className={s.kicker}>C++20 · Simulation</div>
                <h3>AGORA</h3>
                <p>
                  A matching engine lab. I check three fast order books against a simple reference. Drag the slider
                  to fill the cheapest orders first.
                </p>
                <Links slug="agora" />
                <OrderBook />
              </article>
              <article>
                <div className={s.kicker}>Rust · Released</div>
                <h3>Loams</h3>
                <p>
                  I co-maintain a search engine at Ostrium Labs. It reads local or object storage and works with
                  existing Qdrant and Elasticsearch clients.
                </p>
                <Links slug="loams" />
                <div className={s.lab}>
                  <div className={s.titleRow}>Query paths</div>
                  <div className={s.paths}>
                    <span>Qdrant</span>
                    <span>Elasticsearch</span>
                    <strong>Loams</strong>
                    <span>Local files</span>
                    <span>Object storage</span>
                  </div>
                </div>
              </article>
            </div>
          </section>
        </div>
      </div>
      <section className={s.research} id="research" data-surface="night">
        <div className="wrap">
          <div className={s.titleRow}>
            <h2>Research</h2>
            <Link href="/research/">Experiment log →</Link>
          </div>
          <div className={s.pair}>
            <article>
              <div className={s.kicker}>FRONTIER</div>
              <h3>Where did the predicted speedup go?</h3>
              <p>
                Stopping at the first failure saved less time than predicted. Most of the cost came from setting up
                verification before any test could fail.
              </p>
              <Links slug="frontier" />
              <Comparison />
            </article>
            <article>
              <div className={s.kicker}>Temporal Compute · Closed</div>
              <h3>Can a smarter scheduler beat a simple deadline rule?</h3>
              <p>
                My scheduler lost to earliest deadline first in 170 of 200 scenarios. I closed the project after six
                studies found no reliable advantage over strong baselines.
              </p>
              <Links slug="temporal-compute" />
              <div className={s.lab}>
                <div className={s.titleRow}>
                  Scheduling results <span>200 scenarios</span>
                </div>
                <div className={s.dots} aria-hidden="true">
                  {Array.from({ length: 200 }, (_, i) => (
                    <i key={i} />
                  ))}
                </div>
                <p>15 wins · 15 ties · 170 losses</p>
              </div>
            </article>
          </div>
        </div>
      </section>
      <section className={`wrap ${s.history}`} data-surface="paper">
        <div className={s.titleRow}>
          <h2>Experience</h2>
          <Link href="/about/">About me →</Link>
        </div>
        {experience.map((x) => (
          <div className={s.job} key={x.role}>
            <span>{x.when}</span>
            <b>{x.role}</b>
            {x.org}
          </div>
        ))}
      </section>
    </>
  );
}
