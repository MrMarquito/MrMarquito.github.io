# Violet Pulse Motion Implementation Plan

> Archived plan. The final portfolio retains only the hero animation. The project replays were removed after review. Use the [current rendering guide](../../guides/render-motion.md) for commands and tests.

> **For agentic workers:** REQUIRED SUB-SKILL: Use subagent-driven-development (recommended) or executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Show how TruthScore and Pacioli make decisions through two optional six-second animations linked visually to the existing hero.

**Architecture:** Render complex geometry offline. Publish silent clips and stills to the static site. One browser module coordinates the hero and visitor-requested replays; HTML owns the explanation and CSS owns placement.

**Tech Stack:** [Verified local tools and source evidence](../../research/2026-12-19-motion-references.md): Python 3.14, Manim, NumPy, PyAV, Pillow, Playwright and Chrome. Native HTML, CSS and JavaScript on GitHub Pages.

**Spec:** [Follow a request: storyboard and acceptance limits](../specs/2026-12-19-signal-stories-design.md)

**Execution record:** All five tasks implemented and reviewed locally. All 17 tests passed in Chrome and Python, including final fixes for navigation overlap, playback control visibility and keyboard focus recovery. The original checklist below is the implementation plan. Local commit checkpoints were deferred because the worktree already contained overlapping, uncommitted changes. No publishing.

## Global Constraints

- Planning only until approved. Work locally on `portfolio-graduation`. No push, deployment, résumé edit or changes to project destinations. Before execution, record the dirty worktree and preserve outstanding edits. Stage only task-owned changes after a green suite; defer mixed-file commits if separation is unsafe.
- Keep `J.P. Morgan | FIU Capstone`, Demo, Source and Planner labels, theme, filters, keyboard navigation, FTP and optional sound. Do not reuse reference assets or scripts. No new client dependencies.
- Use the spec for exact story beats, captions, accessibility and media limits. Run commands from the repository root in PowerShell. Use `py -3.14 -m unittest discover -s tests -v` as the full suite once tests exist. No reliance on a developer’s temporary files.

## Review Focus

1. Pausing the hero must survive tab changes, scrolling and switching projects.
2. Reduced motion, Save-Data and scripts disabled must leave a readable page without automatic clip downloads.
3. A delayed or rejected play request must never interrupt a different scene.
4. Compression must preserve fine lines, poster alignment and a smooth loop.
5. Filtering or collapsing a playing project must stop hidden playback without losing keyboard access.

---

### Task 1: Render one complete TruthScore example

**Files:** Create `tools/truthscore.py`, `tools/render_motion.py`, `tests/test_media.py`, `assets/truthscore.mp4` and `assets/truthscore.webp`.

**Interfaces:** `py -3.14 -m tools.render_motion truthscore` takes the scene name. Produce the named pair under `assets/` only after both pass validation. Keep rendering intermediates in a temporary directory.

- [ ] Write `MediaTests.test_truthscore_pair` against real files. Assert both exist first; decode with PyAV. Assert `(width, height, frames, fps, audio_tracks) == (720, 400, 144, 24, 0)`, H.264, budgets and poster match. Compare decoded RGB with Pillow: mean absolute channel error ≤8 against the final frame. Check motion with distinct frames at 1 and 3 seconds.
- [ ] Run `py -3.14 -m unittest discover -s tests -p test_media.py -v`. Expect a missing-pair assertion.
- [ ] Implement `TruthScore(Scene)` using the spec’s two contours, outlying point and review ring. Hold the complete result for the last second. Use synthetic paths and deterministic sample positions. No personal data.
- [ ] Implement the render command. Render at 24 fps, decode and validate, export the last frame as WebP, then replace the pair. A failed encode must leave the previous files intact. Use one local media adapter. Keep scene geometry independent.
- [ ] Run the render command, focused test and full suite. Expect green. View frames at 0, 2, 4 and 5.9 seconds. Confirm the ring stays legible at 280 px display width and communicates the decision without color.
- [ ] Local commit checkpoint: `feat: render simulated login review`.

### Task 2: Coordinate the hero and first replay

**Files:** Create `tests/test_motion.py`, `assets/js/motion.js`. Modify `index.html` (hero, TruthScore, scripts), `assets/js/app.js` (motion block only) and `assets/css/main.css` (hero and featured disclosures).

**Interfaces:** Consume Task 1’s pair. Keep `#signal` and `#motion-toggle`. Use `details[data-trace="truthscore"]` containing a summary, figure with still and HTML caption, and initially hidden playback button. Load motion independently from other interactions. Test through visible controls and actual media state.

- [ ] Write Python `unittest` tests using Playwright’s installed Chrome channel against the local page, with request logging and no CDN dependency. `test_trace_disclosure` asserts one “Trace a login” disclosure, no MP4 fetch on expansion, one six-second playback on Play, visible Replay at end and unchanged focus. `test_background_preference` asserts manual pause survives hiding the page and playing a trace.
- [ ] Run `py -3.14 -m unittest discover -s tests -p test_motion.py -v`. Expect a missing disclosure assertion. Preserve existing hero behavior with a regression test before moving code.
- [ ] Move the single-video policy into the motion module. Keep one active owner, reconcile current visibility and preferences on every change, and ignore late completions from superseded play requests. Leave filters, sound and FTP in `app.js`. Register foreground controls only when video is supported.
- [ ] Add the TruthScore disclosure and exact caption from the spec. Use native disclosure behavior and explicit Play. Reserve the display aspect ratio; keep the still and caption on error. Give buttons project-specific accessible names. Keep media separate from Demo and Source.
- [ ] Run the focused tests and full suite. Compare 390 and 1440 px captures. **Gate:** verify the still explains the example, the caption remains readable and each active clip can be stopped. If this fails, fix the first example before expanding.
- [ ] Local commit checkpoint: `feat: coordinate background and login replay`.

### Task 3: Add Pacioli and test competing playback

**Files:** Create `tools/pacioli.py`, `assets/pacioli.mp4`, `assets/pacioli.webp`. Modify `tools/render_motion.py`, `index.html` (Pacioli), `tests/test_media.py` and `tests/test_motion.py`. Fix shared playback in `assets/js/motion.js` only if a test exposes a defect.

**Interfaces:** `py -3.14 -m tools.render_motion pacioli`; `details[data-trace="pacioli"]` uses the same controls. No project-specific playback branch.

- [ ] Add `test_pacioli_pair` using Task 1’s checks. Add `test_replay_exclusion`, `test_filter_and_collapse` and `test_failed_clip`: start both quickly, filter to Security & AI, reopen, then abort the Pacioli request in a fresh page. Assert at most one playing video, hidden replay paused, close resets time, keyboard focus stays on the initiating filter or summary, and TruthScore remains playable.
- [ ] Run the full suite. Expect missing Pacioli media and disclosure assertions.
- [ ] Render a mirrored pair of postings and a second outlined request that resolves to the original ring. Keep the debit and credit marks equal. Add the disclosure “Trace a transfer” and caption using the spec. Verify the final frame contains just one pair.
- [ ] Run the Pacioli render command and full suite. Expect green. Verify the hero resumes only when allowed and a delayed first play cannot stop a later replay.
- [ ] Local commit checkpoint: `feat: illustrate safe payment retries`.

### Task 4: Compare the new hero with the current loop

**Files:** Modify `tools/signal.py`, `tools/render_motion.py`, `tests/test_media.py` and, if approved by comparison, `assets/signal.mp4` and `assets/signal.webp`.

**Interfaces:** `py -3.14 -m tools.render_motion signal` uses the same export process with a first-frame poster. Keep the existing `Signal` scene name and asset URLs.

- [ ] Add `test_split_and_return` against sampled geometry: at `t=0`, the vertical gap between lanes `-1/12` and `1/12` at phase 0.5 must exceed the opening gap by at least 0.5 scene units. Corresponding start/end points and velocities must match within 0.001. Add `test_signal_pair` for the hero limits, first-frame match and loop seam: last-to-first mean RGB difference ≤2× the 95th percentile of adjacent-frame differences.
- [ ] Run the focused media suite. Expect the branch assertion to fail on the original single ribbon. Preserve the current pair in temporary storage for comparison.
- [ ] Update `path(t, lane, phase)` with a periodic displacement envelope, for example `sin(π × phase)²`, and a smooth opposite offset per lane group. Reuse the same path for trails and dots. Check phase continuity independently of video compression.
- [ ] Render, run all tests and compare three consecutive loops at desktop and phone sizes. Prefer the original if readability or budgets regress. If retaining it, leave the experimental geometry and its branch test out of the production changes and record the decision.
- [ ] Local commit checkpoint if accepted: `feat: animate signal separation and return`.

### Task 5: Verify accessibility, delivery and reproduction

**Files:** Extend `tests/test_motion.py`. Update `README.md` and create `docs/guides/render-motion.md`. Adjust the affected portfolio files only for reproduced failures.

**Interfaces:** The guide is the single home for render commands, versions, media checks, poster regeneration, troubleshooting and rollback. Link from README. Keep the spec as the storyboard.

- [ ] Add `test_static_modes`, `test_layout_and_keyboard` and `test_existing_actions`. Log requests with reduced motion, Save-Data and JS disabled in separate contexts. Assert zero automatic MP4s, captions and working links. Test OS preference changes during playback. Check all six widths, 200% zoom equivalent, no overflow, visible focus, 44 px controls, all eight projects, twelve existing project actions, filters and the FTP simulation through restart.
- [ ] Run the suite before fixes. Record passing regression checks as baseline. For each defect, reproduce the specific failure first, then fix only its cause. Keep an absent or unsupported clip from disabling unrelated controls.
- [ ] Document and execute all three render commands from a clean temporary copy. Verify local Markdown paths, media links and captions. Compare `git hash-object assets/docs/resume.pdf` before and after. Confirm ordinary text contrast on the brightest frames and verify tab order manually.
- [ ] Run `py -3.14 -m unittest discover -s tests -v`, `node --check assets/js/app.js`, `node --check assets/js/motion.js` and `git diff --check` separately. Expect zero failures. Record actual byte counts and any browser limitations. A Chrome pass alone does not establish Safari behavior.
- [ ] Local commit checkpoint: `test: verify motion accessibility and document rendering`. Stop before publishing.
