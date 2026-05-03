<p align="center">
  <img src="apps/web/app/icon.svg" width="96" height="96" alt="Recourse">
</p>

<h1 align="center">RECOURSE</h1>

<p align="center">
  <strong>Legal multiverse timeline.</strong><br>
  Drop a contract. Fork it. See alternate realities.
</p>

---

![Multiverse timeline view with main and what-if branches](docs/screenshots/multiverse.png)

## WHAT IS THIS

Recourse turns a legal document into a branching timeline. It extracts every dated event Claude can find — effective dates, deadlines, breaches, notices, terminations, expirations — and plots them chronologically as a multiverse canvas. Then you type *"what if notice was sent on time?"* or *"what if termination happened today?"* and a new branch forks off, showing how rights, risks, and outcomes shift in that alternate reality.

It's not a chatbot. It's a **decision sandbox** for legal strategy.

The source document anchors the canvas as `T₀ // SOURCE` with a rendered page-1 thumbnail. Branches are coordinate-coded `α` (main), `β`, `γ`, `δ`. Events carry `T+Nd` relative time codes alongside calendar dates. A `T₀ · YOU · 2026-05-04` scanline cuts the canvas at today.

## DEMO

| 1. UPLOAD | 2. EXPLORE | 3. FORK |
|---|---|---|
| ![home](docs/screenshots/home.png) | ![timeline](docs/screenshots/multiverse.png) | sidebar &rarr; type hypothetical &rarr; new branch |

## STACK

| Layer | Tech |
|---|---|
| Frontend | Next.js 15 · React 19 · TypeScript · Tailwind · `@xyflow/react` · `lucide-react` |
| Backend | Node 20+ · Express · `multer` · `zod` · `dotenv` |
| AI | `@anthropic-ai/claude-agent-sdk` (subscription auth via local OAuth) |
| PDF | `pdftocairo` for thumbnails · Claude `Read` tool for content |
| Persistence | In-memory store (SQLite swap is a straight refactor) |

## RUN IT

Requires Node 20+, [Claude Code CLI](https://docs.anthropic.com/en/docs/claude-code) authenticated via `claude /login` (Pro or Max), `pdftocairo` (`apt install poppler-utils` or `brew install poppler`).

```bash
git clone https://github.com/pradhankukiran/recourse
cd recourse
npm install

# both at once
npm run dev

# or separately on custom ports
PORT=3001 npm run dev:server   # backend
PORT=3010 npm run dev:web      # frontend
```

The backend opens your browser to the frontend automatically. Drop a PDF on the landing screen and wait ~50s for extraction.

## ARCHITECTURE

```
recourse/
├── apps/
│   ├── server/                       Node + Express + Claude Agent SDK
│   │   └── src/
│   │       ├── index.ts              entry · opens browser
│   │       ├── server.ts             express app · CORS · error handler
│   │       ├── routes/
│   │       │   ├── upload.ts         POST /api/documents · GET /api/documents/:id/thumbnail
│   │       │   ├── timeline.ts       GET /api/timelines/:id
│   │       │   └── whatif.ts         POST /api/timelines/:id/branches
│   │       └── services/
│   │           ├── agent.ts          Claude Agent SDK wrapper
│   │           ├── extraction.ts     JSON-schema extraction + what-if branching
│   │           └── store.ts          in-memory DocumentTimeline store
│   └── web/                          Next.js 15 frontend
│       ├── app/
│       │   ├── page.tsx              landing · upload zone
│       │   ├── timelines/[id]/       multiverse canvas
│       │   ├── icon.svg              favicon
│       │   └── apple-icon.png
│       └── components/
│           ├── MultiverseFlow        React Flow canvas + time mapping
│           ├── EventNode             timeline event card
│           ├── DocumentNode          T₀ source-doc anchor with thumbnail
│           ├── LaneLabelNode         α/β/γ branch tile
│           ├── TodayMarkerNode       T₀ scanline
│           ├── DateAxisTickNode      quarterly date ticks
│           ├── Sidebar               fork composer + branches + posture + risks
│           ├── ForkComposer          what-if input + suggestion chips
│           └── TimelineStats         range · events · branches · risks strip
└── packages/
    └── shared/                       TimelineEvent, TimelineBranch, RiskFlag, ...
```

## EXTRACTION PIPELINE

```
  PDF upload (multer, 20MB limit)
        │
        ▼
  uploads/<timeline-id>.pdf
        │
        ├──────────────────────────────────────┐
        ▼                                      ▼
  pdftocairo                            Claude Agent SDK
  page 1 → PNG thumb                    query({prompt, options})
        │                                      │
        ▼                                      ├─ tools: ["Read"]
  /api/documents/:id/thumbnail           ├─ outputFormat: json_schema
                                                ├─ systemPrompt: extraction rules
                                                ▼
                                    structured JSON: { events[], risks[], summary }
                                                │
                                                ▼
                                    DocumentTimeline { branches: [α main] }
                                                │
                                                ▼
  user types "what if..."     ────►    Claude Agent SDK
                                                │
                                                ├─ tools: []
                                                ├─ baseBranch JSON in prompt
                                                ▼
                                    new TimelineBranch { kind: "what-if" }
                                                │
                                                ▼
                                    timeline.branches += β
```

## DESIGN

Neo-brutalist: gray-100 canvas, white surfaces, 2px black borders everywhere, hard offset shadows (no blur), single yellow accent (`#facc15`), single blue accent (`#3b82f6`). Mono type for timestamps and coordinate codes. Categorical pastel pop colors for event categories. The canvas reads as a coordinate grid with crosshatches every 120px and dots every 25px so the negative space carries information.

## STATUS

| Shipped | Roadmap |
|---|---|
| Upload → extract → render flow | SQLite persistence (in-memory loses state on restart) |
| What-if branch generation | Prompt caching to cut what-if latency from ~50s → ~15s |
| Source doc thumbnail anchor | Streaming progress (events appear as Claude finds them) |
| Greek branch codes (α/β/γ) | Multi-document workspaces |
| T+Nd relative time codes | Export to PDF / Word brief |
| T₀ scanline marker | Per-event risk indicators on the canvas |
| Quarterly date axis | Constellation lines linking shared events across branches |
| Compressed dead-zone time mapping | |
| CORS-direct backend (avoids Next dev proxy 30s timeout) | |
| JSON-schema structured outputs | |

## LICENSE

[MIT](LICENSE) — fork it, ship it, sell it, do whatever. Just keep the copyright notice.
