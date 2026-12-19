# Portfolio Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use subagent-driven-development (recommended) or executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Align résumé and site with backend and security roles.

**Architecture:** Keep the static site. Export a printable résumé to the existing PDF path.

**Tech Stack:** HTML, CSS, JavaScript, PDF

**Spec:** ../specs/2026-12-19-portfolio-design.md

## Global Constraints

Local only. Keep the demo clearly labeled.

## Review Focus

Check employment dates, PDF length, simulated data, filter behavior and narrow layouts.

### Résumé

- [x] Check old PDF for stale dates and sales copy.
- [x] Rewrite `assets/docs/resume.pdf` from editable HTML with completed dates, INIT and both projects.
- [x] Read the exported PDF for text and page count.

### Portfolio

- [x] Feature TruthScore and Pacioli in `index.html` and keep graduation details in the résumé.
- [x] Update `index.html`, `assets/css/main.css`, `assets/js/app.js` and `README.md`.
- [x] Check desktop and mobile rendering, demo labels, links and filters. Run `git diff --check`.
