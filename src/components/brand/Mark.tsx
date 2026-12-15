import fs from "node:fs";
import path from "node:path";
import { RiveMark } from "./RiveMark";
import s from "./Mark.module.css";

/*
  The site's mark: the one hot square. When a Rive file is placed at public/rive/mark.riv (an artboard with a state
  machine named "Mark"; a boolean input "hover" is used if present), the mark becomes that Rive animation, loaded
  lazily on the client. Until then, and whenever the Rive runtime can't start, it is this square in CSS, which
  turns into an insertion bar on hover.
*/
const riv = path.join(process.cwd(), "public", "rive", "mark.riv");
const hasRive = fs.existsSync(riv);

export function Mark() {
  const square = <span className={s.square} aria-hidden="true" />;
  return (
    <span className={s.mark} data-mark>
      {hasRive ? <RiveMark src={`${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/rive/mark.riv`} fallback={square} /> : square}
    </span>
  );
}
