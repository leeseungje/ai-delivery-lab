<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

## Portfolio workflow

- Use pnpm and check lint, TypeScript, Playwright, and the relevant build before publishing.
- The Vercel build supports server routes. GitHub Pages exports the static portfolio. Update `scripts/build-github-pages.mjs` when adding a server-only route.
- Keep Groq text requests and Cloudflare image requests separate. Store tokens in server environment variables and activate image generation only for a verified Workers Free account.
- Use recordings from the actual public or local projects. Keep private material out of the clips and verify pointer, keyboard, touch, and reduced-motion behavior.
- See [portfolio-delivery](skills/portfolio-delivery/SKILL.md) for the portfolio verification and release workflow.
