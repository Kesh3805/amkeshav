import type { Metadata } from "next";
import Link from "next/link";
import { PageHead } from "@/components/chrome/PageHead";
import s from "./writing.module.css";

export const metadata: Metadata = {
  title: "Writing",
  description: "Nothing published yet. The research log is the written record of the work for now.",
};

/* An empty room, said plainly, with the way to the record that does exist. */
export default function WritingPage() {
  return (
    <>
      <PageHead title="Writing" note="Nothing published yet" />
      <div className="wrap">
        <div className={s.empty}>
          <p className={s.text}>
            This room is empty for now. Until something here is worth reading, the written record of the work is the
            research log: every experiment, registered before it ran, with what happened.
          </p>
          <Link href="/research/" className={s.go}>
            Read the research log
          </Link>
        </div>
      </div>
    </>
  );
}
