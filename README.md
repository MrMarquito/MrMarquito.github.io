# Marcos A. Cruz Bazan // Engineering Portfolio

Backend and security engineering portfolio with project demos, source links and a one-page résumé. The color palette draws from Violet Pulse, my PowerShell theme.

Live deployment: **[https://mrmarquito.github.io/](https://mrmarquito.github.io/)**

---

## Architecture & Visual Features

* **Systems & Infrastructure UI:** Engineered with a focused dark-mode developer theme utilizing custom CSS properties, balanced contrast ratios, and scannable typographic hierarchy (*Inter*, *JetBrains Mono*).
* **Interactive FTP Demo:** A browser-only walkthrough of connecting to a sample server, choosing a file, and simulating a download. Optional protocol details explain `PASV` and how the client finds the file transfer port.
* **Modular Codebase:** Decoupled architecture separating presentation logic, styling tokens, and interactive scripts across dedicated asset directories.
* **Project filters:** Browse Systems & Networks, Security & AI, or Applications.
* **Signal animation:** A silent, 12-second Manim loop beside the introduction. It pauses offscreen and starts with a still image when reduced motion or data saving is enabled. Visitors can also pause or play it manually.
  See [Render and verify the hero animation](docs/guides/render-motion.md).
* **Subtle Audio Synthesis:** Optional Web Audio API engine providing synthesized 30ms high-frequency feedback on user interaction.
* **Zero Framework Overhead:** Implemented strictly in semantic HTML5, modern CSS3 (Flexbox & Grid), and native ES6+ JavaScript without external runtime dependencies.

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
├── tools/                  # Manim hero scene and offline exporter
├── tests/                  # Media and browser checks
└── assets/
    ├── signal.mp4          # Silent loop
    ├── signal.webp         # First frame for reduced motion and fallback
    ├── css/
    │   └── main.css        # Design tokens, modal interfaces, and responsive styles
    ├── docs/
    │   ├── resume.html     # Print to Letter PDF at 100%, headers and footers off
    │   └── resume.pdf      # Downloadable PDF resume
    └── js/
        ├── motion.js       # Hero playback
        └── app.js          # Audio, filters and FTP demo
```
