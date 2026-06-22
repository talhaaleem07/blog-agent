# Blog Agent — Gemini API Integration

An autonomous agent that generates complete blog posts using the Google Gemini API (free `gemini-2.5-flash` model).

## Architecture

The project is organized into three main components:

- **[app/components/BlogAgent.jsx](./BlogAgent.jsx)** — Main orchestrator component that manages state and coordinates the pipeline
- **[app/components/Pipeline.jsx](./Pipeline.jsx)** — Visualizes the agent pipeline with real-time status updates
- **[app/components/PostView.jsx](./PostView.jsx)** — Displays the generated blog post with hero image, metadata, and export options

### Supporting Utilities

- **[app/lib/utils/geminiClient.js](./lib/utils/geminiClient.js)** — Gemini API client with request/response handling
- **[app/lib/utils/hero.js](./lib/utils/hero.js)** — Markdown renderer and deterministic SVG hero image generator

## Setup

### 1. Get a Gemini API Key

Visit [ai.google.dev](https://ai.google.dev/) to create a free API key.

### 2. Configure Environment

Copy `.env.example` to `.env.local`:

```bash
cp .env.example .env.local
```

Edit `.env.local` and add your Gemini API key:

```
NEXT_PUBLIC_GEMINI_API_KEY=your_actual_api_key_here
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Pipeline

The agent runs four sequential nodes:

1. **Plan** — Outlines structure, tone, tags, and section headings
2. **Write** — Drafts a ~600 word blog post in markdown
3. **Illustrate** — Generates a color palette and eyebrow label
4. **Compose** — Assembles the final post with hero SVG image

Each node reads and writes to a shared state object—swap any node without affecting others.

## Build

```bash
npm run build
npm start
```

## Lint

```bash
npm run lint
```
