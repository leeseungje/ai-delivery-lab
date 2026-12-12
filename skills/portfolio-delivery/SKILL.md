---
name: portfolio-delivery
description: Update and verify the AI Delivery Lab portfolio, including Korean customization, character generation, project recordings, and Vercel or GitHub Pages releases.
---

# Portfolio delivery

1. Check the working tree and the installed Next.js docs listed in AGENTS.md. Preserve local user edits and test against the deployment mode affected by the change.
2. Change the appearance schema, browser interpreter, model instructions, and CSS together when adding settings. Verify a combined Korean request, a request changing only the text color, and reset in a real browser.
3. Test image generation with missing credentials and invalid requests. Verify the Cloudflare account is on Workers Free before enabling the server-only variables in README. Test a new subject such as a chicken with the live provider when credentials are available.
4. Record only the actual projects with public or mock data. Check each video loads and matches its project. Use focus and touch as well as pointer hover, and check reduced motion.
5. Run the README checks and verify the static export if routing or asset URLs changed. When publishing is requested, confirm the destination serves the tested revision and report any missing credentials or verification.
