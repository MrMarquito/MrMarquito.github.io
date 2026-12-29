# Marcos A. Cruz Bazan // Engineering Portfolio

Backend and security engineering portfolio with project demos, source links and a one-page résumé. The color palette draws from Violet Pulse, my PowerShell theme.

Live deployment: **[https://mrmarquito.github.io/](https://mrmarquito.github.io/)**

---

## Architecture

- **Neon Orbit theme:** Dark navy surfaces, violet-to-cyan accents, rounded panels, and a responsive two-column hero. A light theme is available through the header toggle.
- **Self-hosted assets:** Space Grotesk and JetBrains Mono load from `assets/fonts/`; no third-party runtime resources are required.
- **Canvas globe:** A lightweight 2D canvas renders the dotted sphere, orbit rings, and star field. It pauses offscreen and uses a static frame for reduced motion or data saving.
- **Project index:** Eight projects with links, tech stacks, filters, and an interactive FTP demo.
- **Contact dialog:** Collects sender details and opens the visitor's email app. The recipient is loaded from the public résumé at send time instead of being embedded in the site source.
- **Static site:** GitHub Pages serves semantic HTML, one stylesheet, and two vanilla JavaScript files without a build step or backend.

---

## Featured Systems

| System | Architecture & Stack | Focus Area |
| :--- | :--- | :--- |
| [TruthScore](https://mrmarquito.github.io/Capstone-2-TruthScore/) | Flutter, FastAPI, Node/Hono, Azure SQL, scikit-learn | J.P. Morgan capstone on suspicious access across departments. The demo uses simulated data. |
| [Pacioli](https://github.com/MrMarquito/Pacioli) | Rust, PostgreSQL, Axum | Double-entry accounting with balanced postings, safe retries and an append-only journal |
| [EntropyShield](https://github.com/MrMarquito/entropyshield) | Python, FastAPI, WebSockets | Detecting and masking sensitive data in outbound requests |
| **Socket FTP Protocol Client** | Python, Raw BSD Sockets, TCP/IP, RFC 959 | Bare-metal TCP handshake handling, PASV bit-shifting, and packet streams |
| **StockFW**                    | FastAPI, PostgreSQL, Flutter, Scikit-Learn, Docker    | Atomic inventory ledger, EOQ auto-replenishment, and ML shrinkage detection |
| **SchemaFlow Studio** | Flutter Web, Canvas API, SQL DDL | Visual entity-relationship graph modeling and dynamic ANSI SQL generation |
| [Degree Bottleneck](https://github.com/MrMarquito/degree-bottleneck) | JavaScript, HTML, CSS | Prerequisite planning for FIU’s CS track from Fall 2026 onward |
| **Culinary Engine** | Flutter, Dart, REST Integration, Client-Side Cache | Typo-tolerant heuristic queries, infinite scrolling, and offline persistence |

---

## Technical skills

* **Languages:** Python, Rust, TypeScript, JavaScript, SQL, Dart, Swift (Apple Certified), Java, C++, C
* **Systems & Networking:** Raw Socket Programming (TCP/IP), Zero-Trust IAM, RFC 959 Protocol, Linux, Docker
* **Frameworks & Tools:** Flutter, FastAPI, Node.js, Hono API, Scikit-Learn, SQLAlchemy ORM, Git
* **Typography & Icons:** Inter, JetBrains Mono, FontAwesome 6.5.1, Devicon

---

## Repository Structure

```text
├── index.html              # Semantic HTML5 entrypoint and structural layout
├── README.md               # Project overview, architecture, and documentation
├── .gitignore              # Ignored local environment artifacts
└── assets/
    ├── signal.mp4          # Silent loop
    ├── signal.webp         # First frame for reduced motion and fallback
    ├── css/
    │   └── main.css        # Design tokens, modal interfaces, and responsive styles
    ├── docs/
    │   └── resume.pdf      # Downloadable PDF resume
    └── js/
        ├── motion.js       # Hero playback
        └── app.js          # Filters and FTP demo
```
