---
name: portfolio-delivery
description: Update and verify the AI Delivery Lab portfolio, including Korean customization, character generation, project recordings, and Vercel or GitHub Pages releases.
---

# Portfolio delivery

Start with the repository's [AGENTS.md](../../AGENTS.md) and the [README](../../README.md). Use the checks below for the parts of the product changed.

## Appearance changes

- Trace the request from `src/lib/portfolio-appearance.ts` through the browser form, `/api/customize`, and the page's CSS. Extend the schema, parser, model instructions, and rendering that correspond to the new setting.
- Try a compound Korean prompt such as “배경은 라벤더, 글자색은 남색, 제목은 가운데로.” Check the rendered colors and layout. Follow with a text-color-only request and verify that it preserves the earlier background and layout. Use **원래대로** to verify reset.
- Retry the same browser-supported request with the AI call unavailable. The supported fields should still apply and the status should explain that the browser handled the request.

## AI review and character generation

- For a review change, switch to Search and confirm the request field reflects the selected project. Execute the pipeline and inspect the returned Korean plan, independent review, and concrete verification items. A verification plan should remain distinguishable from tests that were actually run.
- For image changes, check the missing-credential path and request validation first. With the configured free provider available, use a custom subject such as “노란 장화를 신은 닭” and verify the returned JPEG displays. Keep the built-in character examples usable without a provider.

## Video previews and release

- Confirm each preview matches its own project. Test hover, keyboard focus, **영상 보기**, and reduced motion. Verify the actual video can play and that selecting a different project changes the source.
- Run the checks in the README for the affected deployment mode. If routes or assets changed, include the static export and check links under the repository base path.
- When publication is requested, verify the public address serves the intended revision. Report which checks actually ran and identify any external service that could not be verified.
