# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Primary: collaborators and clients, people who might build something with Keshav (an open-source project like those at Ostrium Labs, a research collaboration, or a commissioned backend). They arrive from a GitHub repo, a LinkedIn message or a link in an essay, and want to know quickly what he can build, how he works, and how to reach him.

Secondary: hiring managers and engineers who read case studies and the research log in depth.

## Product Purpose

A personal site for Keshav, a backend engineer. It shows what he has built and how he thinks, and gets the right people to write to him. Success: a collaborator or client understands what he can do for them and makes contact.

## Positioning

Production rigor and research curiosity are one trait, shown together: the same person ships systems that have to be right (GST compliance at jpteam / C1X, where a dashboard went from over 3,000 ms to under 15 ms) and runs preregistered experiments that are allowed to fail (FRONTIER, Temporal Compute), and publishes the failures with the results.

## Operating Context

Next.js 16 static export on GitHub Pages at amkeshav.me (basePath from `BASE_PATH`). Content lives in `content/work/*.mdx`, `content/research/*.json` and `content/writing/*.mdx`. Visitors land on the homepage or directly on a case page or essay.

## Capabilities and Constraints

- Every project keeps a case page (`content/work`). Groups: professional (jpteam / C1X Inc.), independent, open source (Ostrium Labs), research.
- The research log keeps all registered experiments and their recorded verdicts, including refuted and failed ones.
- Figure 1 (the belief-revision trace replay) and the five essays are not required to survive the redesign; open decision whether they stay, move or go.
- Undecided: whether the phosphor dot field, the generated project plates and the footer archive image stay. The critique of 2026-12-09 flagged them as generic.

## Brand Commitments

- Name: Keshav. Domain amkeshav.me. Contact: email, GitHub (Kesh3805), LinkedIn.
- Voice: plain, first person, specific; claims are scoped exactly. Ostrium Labs projects are described as projects, with no per-person contribution claims.
- Keshav has rejected, as too generic or "slop": a light type-led homepage (31 Oct 2026), a cinematic "Infinite Index" homepage, an illustrated field guide, a LaTeX report look, and the dark phosphor "field report" (Dec 2026). He liked Making Software, Immersive Garden, Non-Objective: Time, Odd Works, Nothin' and OXMAN; found Rauno and Teenage Engineering too playful. He wants the site to be ambitious.

## Evidence on Hand

- Case studies with real numbers and scope tables (`content/work`).
- Research data: `content/research/frontier.json`, `temporal-compute.json`, `content/research/data/cs-flagship-trace.json`.
- SVG engineering figures in `src/components/figures` and `src/components/plates`.
- No testimonials, client logos or press. Do not invent any. The project plates in `public/art` are AI-generated and must not be presented as real artifacts.

## Product Principles

1. Show the work itself; every claim traces to something on the page.
2. One story: rigor and curiosity in the same person, not two personas.
3. Failures are evidence, not confessions; show them plainly, once.
4. Make contact easy and obvious for a collaborator.
5. The site must hold up with every effect off.

## Accessibility & Inclusion

WCAG 2.1 AA. Reduced motion respected. Works without JavaScript for reading.
