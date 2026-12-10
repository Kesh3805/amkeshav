import type { WorkEntry } from "./content";

/*
  The exhibition's rooms, in the order the floor plan walks them. Every page that numbers a work takes its number
  from here, so "1.1" means the same object on the homepage, the checklist and the case page.
*/
export const rooms = [
  {
    id: "production",
    name: "Production",
    kind: "professional",
    text: "Systems in daily use by paying customers, built at C1X Inc. (jpteam). The code is private; what can be shown is what changed, and by how much.",
  },
  {
    id: "open-source",
    name: "Open source",
    kind: "open-source",
    text: "Tools maintained in the open with Ostrium Labs. Here the code is the exhibit, and the parts I did not build are named as such.",
  },
  {
    id: "research",
    name: "Research",
    kind: "research",
    text: "Experiments registered before they run, with what would count as a failure written down first. Two programs, and every result they produced, including the ones that went against me.",
  },
  {
    id: "independent",
    name: "Independent",
    kind: "independent",
    text: "Work done on my own time, from a belief store in Rust to things that never shipped. Each says how far it got.",
  },
] as const;

export type RoomId = (typeof rooms)[number]["id"];

export function roomsOf(work: WorkEntry[]) {
  return rooms.map((r, i) => ({ ...r, n: i + 1, works: work.filter((w) => w.kind === r.kind) }));
}

/** The work in walking order: room by room, each room in its own order. */
export function walkingOrder(work: WorkEntry[]) {
  return roomsOf(work).flatMap((r) => r.works.map((w, j) => ({ w, room: r, no: `${r.n}.${j + 1}` })));
}
