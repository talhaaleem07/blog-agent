# Blog Agent — Autonomous Blog Generator with Gemini API

An autonomous agent powered by Google's free Gemini 2.5 Flash API that generates complete, production-ready blog posts with hero images, metadata, and styling.

## Quick Start

### 1. Get Gemini API Key
Visit [ai.google.dev](https://ai.google.dev/) and create a free API key.

### 2. Setup Environment
```bash
cp .env.example .env.local
# Edit .env.local and add your Gemini API key
```

### 3. Install & Run
```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Architecture

### Component Layer (`app/components/`)
- **BlogAgent.jsx** — Main orchestrator component managing state and UI flow
- **Pipeline.jsx** — Real-time pipeline visualization showing node execution status
- **PostView.jsx** — Display post with hero SVG, metadata, and export options

### Agent Layer (`app/lib/agent/`)
- **gemini.js** — Gemini API client with request/response handling
- **orchestrator.js** — Coordinates four-node pipeline execution
- **state.js** — State management with reducers for agent and pipeline state
- **useAgent.js** — React hook integrating agent with component layer

### Utilities (`app/lib/utils/`)
- **hero.js** — Markdown renderer & deterministic SVG hero image generator
- **geminiClient.js** — Alternative direct API client (components use this)
- **markdown.js** — Markdown utility re-exports

## Pipeline Nodes

1. **Plan** — Analyzes title; generates outline, tone, tags, section headings
2. **Write** — Drafts ~600 word blog post in conversational markdown
3. **Illustrate** — Creates harmonious color palette and eyebrow label
4. **Compose** — Assembles final post with hero SVG and metadata

Each node reads and writes to shared state—swap any node without affecting others.

## Build & Deploy

```bash
npm run build
npm start
```

For production deployment:
- Ensure `NEXT_PUBLIC_GEMINI_API_KEY` is set in your hosting environment
- Consider rate limiting or caching responses for high traffic
- Monitor Gemini API usage and costs

## Development

Lint code:
```bash
npm run lint
```

The app uses:
- **Next.js 16** with React 19
- **Tailwind CSS 4** for styling
- **React Compiler** for optimized rendering
- **ESLint 9** for code quality

See [SETUP.md](./SETUP.md) for detailed configuration notes.
