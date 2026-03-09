# Clipstream

A scalable audio processing pipeline built with Next.js, BullMQ, Redis, and Postgres.

Upload audio files, run background processing jobs (metadata extraction, format conversion, waveform generation), and monitor results in real-time.

## Tech Stack

- **Next.js 16** (App Router) — Full-stack framework
- **Prisma** — Type-safe ORM with PostgreSQL
- **BullMQ** — Redis-backed job queue with retries, progress tracking, rate limiting
- **Redis** — Message broker for the job queue
- **music-metadata** — Audio metadata extraction
- **Tailwind CSS** — Styling
- **Zod** — Runtime input validation with TypeScript inference

## Getting Started

### Prerequisites

- Node.js 20+
- Docker (for Redis + Postgres)

### Setup

```bash
# Install dependencies
npm install

# Start Redis + Postgres
npm run docker:up

# Generate Prisma client + run migrations
npm run db:generate
npm run db:migrate

# Start the dev server (terminal 1)
npm run dev

# Start the worker (terminal 2)
npm run worker
```

Open [http://localhost:3000](http://localhost:3000).

## Architecture

```
Client (Browser)
    |
    v
Next.js API Routes ──> Postgres (Prisma)
    |
    v
BullMQ Queue ──> Redis
    |
    v
Worker Process ──> Audio Processing ──> Results back to Postgres
```
