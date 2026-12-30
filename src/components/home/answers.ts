import type { NormalizedMessageInput } from "@parergon/react";

/*
  The questions on the first screen, and their answers. Nothing calls a model: the words were written in advance and
  the figures are the recorded ones from the case studies and content/research. Parergon draws them. Each figure is
  bound to a path in `data`, so a number that is not in the data cannot appear in a chart.
*/
type Nodes = Record<
  string,
  { type: string; props: Record<string, unknown>; children?: string[] }
>;

export const message = (id: string, text: string, nodes: Nodes) =>
  ({
    id,
    status: "complete",
    parts: [
      ...(text ? [{ type: "text", id: "words", text }] : []),
      {
        type: "surface",
        id: "plan",
        surface: {
          id: "plan",
          revision: 0,
          rootId: "root",
          nodes: Object.fromEntries(
            Object.entries(nodes).map(([key, node]) => [
              key,
              { id: key, ...node },
            ]),
          ),
        },
      },
    ],
  }) as unknown as NormalizedMessageInput;

export interface Answer {
  readonly id: string;
  readonly question: string;
  readonly href: string;
  readonly more: string;
  readonly data: Record<string, unknown>;
  readonly message: NormalizedMessageInput;
}

const answer = (
  id: string,
  question: string,
  slug: string,
  more: string,
  data: Record<string, unknown>,
  text: string,
  nodes: Nodes,
): Answer => ({
  id,
  question,
  href: `/work/${slug}/`,
  more,
  data,
  message: message(id, text, nodes),
});

export const answers: readonly Answer[] = [
  answer(
    "gst",
    "What did you make faster?",
    "gst-platform",
    "How the GST rewrite works",
    {
      limit_ms: 15,
      reads: [
        { version: "Before, at least", ms: 3000 },
        { version: "After, at most", ms: 15 },
      ],
    },
    "The status dashboard accounting firms open at GST filing time. Every read recalculated each client’s status. Now a return updates its status when it changes, and the dashboard **fetches one row**.",
    {
      root: { type: "Card", props: {}, children: ["now", "chart"] },
      now: {
        type: "Kpi",
        props: {
          label: "A status read now takes less than",
          unit: "ms",
          value: { path: "/limit_ms" },
        },
      },
      chart: {
        type: "BarChart",
        props: {
          title: "Status read at peak load",
          unit: "ms",
          x: "version",
          xLabel: "Version",
          y: ["ms"],
          labels: ["Time"],
          data: { path: "/reads" },
        },
      },
    },
  ),
  answer(
    "wrong",
    "What did you get wrong?",
    "temporal-compute",
    "Read the six studies",
    {
      losses: 170,
      results: [
        { result: "Lost", scenarios: 170 },
        { result: "Tied", scenarios: 15 },
        { result: "Won", scenarios: 15 },
      ],
    },
    "My scheduler. I thought weighing the value of each job would beat simply running the **earliest deadline first**. It didn’t, and five more studies found no reliable advantage. I closed the project.",
    {
      root: { type: "Card", props: {}, children: ["lost", "chart"] },
      lost: {
        type: "Kpi",
        props: {
          label: "Scenarios lost, out of 200",
          value: { path: "/losses" },
        },
      },
      chart: {
        type: "BarChart",
        props: {
          title: "My scheduler against earliest deadline first",
          x: "result",
          xLabel: "Result",
          y: ["scenarios"],
          labels: ["Scenarios"],
          data: { path: "/results" },
        },
      },
    },
  ),
  answer(
    "frontier",
    "Which result surprised you?",
    "frontier",
    "Read the experiment",
    {
      predicted: 92.9,
      savings: [
        { run: "Cost model", saved: 92.9 },
        { run: "Linux", saved: 33.6 },
        { run: "Windows", saved: 6.4 },
      ],
    },
    "Stopping a check at its first failure should have saved nearly all of the time. Then I timed it. **Starting the interpreter** cost far more than running the tests.",
    {
      root: { type: "Card", props: {}, children: ["model", "chart"] },
      model: {
        type: "Kpi",
        props: {
          label: "Saving the cost model predicted",
          unit: "%",
          value: { path: "/predicted" },
        },
      },
      chart: {
        type: "BarChart",
        props: {
          title: "Verification time saved",
          unit: "%",
          x: "run",
          xLabel: "Run",
          y: ["saved"],
          labels: ["Saved"],
          data: { path: "/savings" },
        },
      },
    },
  ),
  answer(
    "parergon",
    "What was Parergon’s worst bug?",
    "parergon",
    "Read the Parergon case study",
    {
      words: 24828,
      dropped: [
        { renderer: "First npm alpha", words: 259 },
        { renderer: "Revised", words: 0 },
      ],
    },
    "It silently **dropped words** after line breaks in table cells. I replayed 72 answers from three models, counted what went missing, and fixed the renderer until the same set came through whole.",
    {
      root: { type: "Card", props: {}, children: ["words", "chart"] },
      words: {
        type: "Kpi",
        props: { label: "Words replayed", value: { path: "/words" } },
      },
      chart: {
        type: "BarChart",
        props: {
          title: "Words lost",
          x: "renderer",
          xLabel: "Renderer",
          y: ["words"],
          labels: ["Words lost"],
          data: { path: "/dropped" },
        },
      },
    },
  ),
];
