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

- Use pnpm. Check the working tree before editing and preserve changes already present. Run lint, TypeScript, the relevant Playwright cases, and the build for each affected deployment mode.
- Vercel serves AI routes. GitHub Pages uses an export at `/ai-delivery-lab`. Include new server-only route handlers in `scripts/build-github-pages.mjs` and use the configured base path for public assets.
- Appearance changes are partial updates. Keep the browser interpreter, API schema, model instructions, and CSS renderer aligned when extending the supported settings. Keep the browser-interpreted values authoritative when merging the model response.
- Keep Groq text calls and Cloudflare image generation on the server. Image generation is enabled only after the operator confirms a Workers Free account. Keep credentials out of output, example requests, and the Git tree.
- The Delivery Lab reports plans and independent review findings. Preserve the distinction between generating a test plan and executing a test.
- Use recordings of the actual public or mock-data projects. Preserve keyboard, touch, and reduced-motion behavior when adjusting previews.
- For change-specific checks and release verification, use [portfolio-delivery](skills/portfolio-delivery/SKILL.md).
