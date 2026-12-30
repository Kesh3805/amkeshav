# amkeshav.me

Keshav’s portfolio, built with Next.js and exported as static HTML. The homepage pairs backend engineering case studies with interactive examples. Each project has its own permanent URL.

## Run locally

Use Node.js 24 and the pnpm version in package.json. Git LFS supplies the assets for the Unwritten prototype.

```sh
git lfs pull
pnpm install --frozen-lockfile
pnpm dev
```

## Content

- Edit project summaries, roles, links and evidence in `content/work/*.mdx`. The project index and detail pages read the same entries.
- The homepage uses `@parergon/react/headless` with three sample revenue rows. The host component handles selection and totals. The QR and order book simulations and the memory example run locally. They do not call the original backends.
- The GST read comparison and research figures show recorded values. Keep them consistent with the case studies and `content/research/*.json`.
- The homepage and About page share the timeline in `src/lib/site.ts` with the printable résumé at `/resume/`.
- The research log retains stable experiment links, including closed and inconclusive studies.

## Verify and deploy

```sh
pnpm typecheck
pnpm lint
pnpm test
pnpm build
pnpm exec playwright install chromium
pnpm test:e2e
```

Run `pnpm start` to inspect the export on port 4310. With that server running, use `node scripts/hero-shots.mjs` for desktop and phone previews. To refresh the social image, run `node scripts/social-preview.mjs` and rebuild.

The Checks workflow tests branches and pull requests. A push to main deploys the export to GitHub Pages at [amkeshav.me](https://amkeshav.me/).
