/*
  Colour worlds. Each chapter of the homepage paints the whole screen in one colour, and the blocks take their
  palette from it. The same values live in globals.css as --world-* custom properties (the page's background and
  text); keep the two in step.

  Palette slots (see TONE in formations.ts): base, accent, alt, dim.
*/

export type World = {
  bg: string;
  ink: string;
  blocks: [base: string, accent: string, alt: string, dim: string];
};

const chalk = "#f4efe4";
const ink = "#16161a";
const cobalt = "#2b3fe0";
const saffron = "#f5b83d";
const coral = "#f2775a";

export const worlds = {
  cobalt: { bg: cobalt, ink: chalk, blocks: [chalk, saffron, "#a9b5ff", "#1d2cb4"] },
  saffron: { bg: saffron, ink, blocks: [ink, cobalt, chalk, "#d39a26"] },
  mint: { bg: "#bfdcc8", ink, blocks: [ink, cobalt, chalk, "#9fc2aa"] },
  coral: { bg: coral, ink, blocks: [chalk, ink, ink, "#f7a58f"] },
  night: { bg: "#141418", ink: chalk, blocks: [chalk, coral, saffron, "#4a4a55"] },
  lilac: { bg: "#cdc5f4", ink, blocks: [ink, coral, chalk, "#a99fe0"] },
  paper: { bg: "#efebe2", ink, blocks: [ink, cobalt, coral, "#d9d3c6"] },
} satisfies Record<string, World>;

export type WorldId = keyof typeof worlds;
export const isWorld = (id: string | undefined): id is WorldId => !!id && id in worlds;
