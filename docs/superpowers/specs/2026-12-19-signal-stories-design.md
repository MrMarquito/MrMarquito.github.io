# Violet Pulse: follow a request

**Archived storyboard.** The final portfolio keeps the hero animation and restores the two featured cards to text and links only. See the [portfolio brief](../../../PRODUCT.md), [research](../../research/2026-12-19-motion-references.md) and [current rendering guide](../../guides/render-motion.md).

## Visual story

Use the existing ribbon as a common path. A cyan point represents one request. Violet paths show expected behavior; a hollow ring marks a decision. Pair every color change with a shape change and an HTML explanation. All examples are explicitly illustrative.

| Scene | Opening | Decision | End frame |
| --- | --- | --- | --- |
| **Hero · 12 s loop** | A bundle of fine violet strands turns in shallow perspective. | At 4 s a cyan packet separates; two paths fan out into a translucent, twisted surface. | From 8–12 s the packet rejoins and all strands return to their starting phase and velocity. |
| **TruthScore · 6 s** | 0–2 s: faint traces form two nested contours for past logins and department patterns. | 2–4 s: an unfamiliar device at an unusual hour sends one point outside both contours. The camera settles over the divergence. | 4–6 s: freeze the point inside a hollow ring. Caption: “Simulated login: a new device and an unusual hour prompt review.” |
| **Pacioli · 6 s** | 0–2 s: one transfer splits into equal debit and credit strokes around a center line. | 2–4 s: a delayed echo retraces the request. Its outline fits the first request exactly. | 4–6 s: the echo disappears into the first ring. Only one pair remains. Caption: “Illustration: the same request was retried. The ledger records one transfer.” |

Use deterministic sampled curves, projected depth, opacity and occlusion in Manim. Keep labels in HTML. No copied assets, brand motifs, footage, download gates, fabricated risk scores or benchmark claims.

## Interaction

Keep the hero text, actions and native scroll. Desktop puts the loop to the right; phones keep it faint and masked. Below each featured description, a native disclosure (“Trace a login” or “Trace a transfer”) opens an inline still and caption. The existing Demo and Source actions remain independent. Expanding a disclosure does not fetch video. A local Play button starts the clip once; Pause, Resume and Replay keep the same focus target. Keep the end frame visible. Closing resets the replay. Do not move focus on completion.

Treat the top control as **Pause background / Play background**. A project replay temporarily suspends the hero. Only one clip can play at a time. A new replay pauses the previous one. Hiding a card, leaving the viewport or hiding the tab pauses a replay; returning requires explicit Resume. Resume the hero only when visible, permitted and no replay is active. A manual background pause survives scene switches and tab changes. Reduced motion and data saving start static, with explicit playback still available. A change to reduced motion pauses active playback.

## Approaches and scope

**Recommended:** render the complex motion offline and use native video with small HTML controls. This reuses the verified toolchain and keeps download costs under visitor control. An SVG-only treatment would be lighter for simple paths but loses some depth. Live 3D would suit free camera movement; that interaction has no role in these two explanations. Revisit it only if user tests reveal a need.

Start with TruthScore beside the existing hero. Compare a still and replay at 390 and 1440 px. Continue only if readers can identify the decision from the still, read the project text without obstruction and stop motion easily. Add Pacioli next, then decide whether the new hero improves on the current loop.

## Proposed acceptance limits

- Preserve static GitHub Pages, Violet Pulse, `J.P. Morgan | FIU Capstone`, all eight projects, existing links, FTP simulation, optional audio and unchanged résumé. No new browser dependencies. Keep source and tests out of the page load.
- Hero: 840×560 at 24 fps, 288 frames, ≤1,200,000 bytes. Replays: 720×400 at 24 fps, 144 frames each, ≤750,000 bytes each. Silent H.264 MP4, WebP stills ≤60,000 bytes each. Budgets are targets to verify during rendering.
- Reserve dimensions before loading. Use the opening frame as hero poster and the final frame as each project still. No project MP4 request before Play. No automatic MP4 request for reduced motion or Save-Data. No page-level loader or scroll interception.
- At 320, 390, 768, 820, 1100 and 1440 CSS pixels: no horizontal overflow, readable captions, visible focus, controls at least 44 px tall, 4.5:1 contrast for ordinary text. No flashes. Missing media or disabled scripting leaves the explanation and existing links usable.
