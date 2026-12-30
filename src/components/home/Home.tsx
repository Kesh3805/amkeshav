import Link from "next/link";
import { getWork, getWorkBySlug } from "@/lib/content";
import { experience } from "@/lib/site";
import { Ask } from "./Ask";
import { Belief } from "./Belief";
import { MakeItLie, OpenTotal, YourJson } from "./ParergonDemos";
import { Race } from "./Race";
import s from "./Home.module.css";

function Links({
  slug,
  label = "Read the case study",
}: {
  slug: string;
  label?: string;
}) {
  const github = getWorkBySlug(slug)!.links.find((l) =>
    l.href.startsWith("https://github.com/"),
  );
  return (
    <p className={s.links}>
      <Link href={`/work/${slug}/`}>{label}</Link>
      {github && <a href={github.href}>GitHub</a>}
    </p>
  );
}

export function Home() {
  return (
    <>
      <section id="top" className={s.hero} data-surface="night">
        <div className={`wrap ${s.opening}`}>
          <h1 data-hero-name>Keshav</h1>
          <div className={s.intro}>
            <p>
              I build backend systems for accounting firms at C1X, and Parergon,
              an open-source SDK that turns AI answers into interfaces.
            </p>
            <p className={s.links}>
              <Link href="/resume/">Résumé</Link>
              <a href="#work">Try Parergon</a>
            </p>
          </div>
          <Ask />
          <p className={s.credit}>
            Parergon draws these answers from recorded results. I wrote the
            words, and no model is called.
          </p>
        </div>
      </section>

      <section id="work" className={s.parergon} data-surface="paper">
        <div className="wrap">
          <div className={s.title}>
            <h2>Parergon</h2>
            <div>
              <p className={s.pitch}>
                Your app already has the data. Parergon turns it into an answer
                people can use.
              </p>
              <p>
                It draws charts, tables, cards and forms in React and Angular
                while the reply streams. A model can plan the layout, but every
                figure comes from your app.
              </p>
              <code className={s.install}>
                npm install @parergon/react@alpha
              </code>
              <p className={s.links}>
                <a href="https://parergon.ostriumlabs.org/">Visit Parergon</a>
                <a href="https://parergon.ostriumlabs.org/docs/">Docs</a>
                <a href="https://parergon.ostriumlabs.org/studio/">Studio</a>
                <a href="https://github.com/Kesh3805/parergon">GitHub</a>
              </p>
            </div>
          </div>

          <h3>Paste any JSON and get an interface</h3>
          <p className={s.about}>
            Parergon reads the names, units and dates, then picks the layout.
            This runs in your browser with no model.
          </p>
          <YourJson />

          <div className={s.two}>
            <div>
              <h3>Take a total apart</h3>
              <p className={s.about}>
                Open it and pull a month out. The app has the rows, so it needs
                no second model call.
              </p>
              <OpenTotal />
            </div>
            <div>
              <h3>Try to make it lie</h3>
              <p className={s.about}>
                Type any figure you like. Parergon refuses a figure the model
                wrote itself and keeps the sentence.
              </p>
              <MakeItLie />
            </div>
          </div>
          <div className={s.scope}>
            <p>
              It works with React 18 and 19 and Angular 22.2 or newer, and reads
              messages from the Vercel AI SDK and parts of A2UI and AG-UI. It is
              a public alpha, and it does not check the model’s sentences.
            </p>
            <Link href="/work/parergon/">Read the Parergon case study</Link>
          </div>
        </div>
      </section>

      <section id="index" className={s.production} data-surface="paper">
        <div className="wrap">
          <h2>In production at C1X</h2>
          <div className={s.story}>
            <div>
              <h3>Who gets the last item when twenty people scan at once?</h3>
              <p>
                I built the redemption backend for QR campaigns. It takes a
                lock, then checks and updates the stock in one step. Run both
                versions here and see what the obvious one does.
              </p>
              <Links slug="questqr" />
            </div>
            <Race />
          </div>
          <div className={s.story}>
            <div>
              <h3>Tax software fails quietly</h3>
              <p>
                A wrong total still renders, and a dropped invoice still returns
                200. On the GST platform I built the invoice matching, and I
                hold a batch when the government portal times out rather than
                send it twice.
              </p>
              <Links slug="gst-platform" />
            </div>
            <dl className={s.facts}>
              <div>
                <dt>Unit tests in the core service</dt>
                <dd>8,500+</dd>
              </div>
              <div>
                <dt>Tenant filters merged into one service</dt>
                <dd>19</dd>
              </div>
              <div>
                <dt>Containers started per end-to-end run, down from 26</dt>
                <dd>1</dd>
              </div>
            </dl>
          </div>
        </div>
      </section>

      <section id="systems" className={s.systems} data-surface="paper">
        <div className="wrap">
          <div className={s.row}>
            <h2>Things I built to find out</h2>
            <Link href="/work/">All {getWork().length} projects</Link>
          </div>
          <div className={s.story}>
            <div>
              <h3>Cognitive Substrate</h3>
              <p>
                A Rust memory store for AI agents. It can replay a decision with
                only the evidence the agent had then, or ask what it would
                decide now.
              </p>
              <Links slug="cognitive-substrate" />
            </div>
            <Belief />
          </div>
          <div className={s.trio}>
            <article>
              <h3>AGORA</h3>
              <p>
                Three fast C++ order books must match a slow, simple one event
                for event. I killed the process 40 times and it recovered every
                acknowledged command.
              </p>
              <Links slug="agora" />
            </article>
            <article>
              <h3>Loams</h3>
              <p>
                A Rust search engine I co-maintain at Ostrium Labs. Existing
                Qdrant and Elasticsearch clients can query local files or object
                storage.
              </p>
              <Links slug="loams" />
            </article>
            <article>
              <h3>Research</h3>
              <p>
                Thirty experiments and their verdicts. The log keeps the ones
                that failed, from <Link href="/work/frontier/">FRONTIER</Link>{" "}
                and <Link href="/work/temporal-compute/">Temporal Compute</Link>
                .
              </p>
              <p className={s.links}>
                <Link href="/research/">Open the experiment log</Link>
              </p>
            </article>
          </div>
        </div>
      </section>

      <section className={s.history} data-surface="paper">
        <div className="wrap">
          <div className={s.row}>
            <h2>Experience</h2>
            <Link href="/about/">About me</Link>
          </div>
          {experience.map((job) => (
            <div className={s.job} key={job.role}>
              <b>{job.role}</b>
              <span>{job.org}</span>
              <span>{job.when}</span>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
