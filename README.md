# Interview Simulator

A Next.js + Anthropic API web app for practicing behavioral, open-ended case, and
situational interview questions. Generates role-tailored questions, accepts free-form
or multiple-choice answers, and streams detailed feedback (with a STAR breakdown for
behavioral questions).

## Features

- **Three question categories**: behavioral (STAR), open-ended case, situational judgment.
- **Three difficulty levels**: Easy, Medium, Hard.
- **Job-description aware**: paste the JD text, or paste a URL — the server fetches
  and extracts it via Mozilla Readability.
- **Two answer modes per question**: free-form text, or pick from four
  multiple-choice options (one designed to be best, three plausible-but-flawed).
- **Streaming AI feedback**: strengths, missed key points, STAR breakdown for
  behavioral questions, and an outline for an improved answer.
- **Personalized**: edit `CLAUDE.md` in the project root with your background; it's
  injected into every prompt.

## Setup

```bash
npm install
cp .env.local.example .env.local
# then edit .env.local and set ANTHROPIC_API_KEY=sk-ant-...
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

Edit `CLAUDE.md` with your background, target roles, and goals — the app reads it on
every request.

## Deploy to Vercel

1. Push this repo to GitHub.
2. Import it in Vercel.
3. Add an environment variable: `ANTHROPIC_API_KEY` = your key.
4. Deploy.

`CLAUDE.md` is bundled in the project, so personalization travels with the deploy.
Update it and redeploy when your situation changes.

## Architecture

- **`app/page.tsx`** — landing page.
- **`app/interview/page.tsx`** — single-page state machine: setup → question → answer → streaming feedback → next → summary.
- **`app/api/questions/route.ts`** — `POST` returns N questions as JSON. Uses Claude with structured JSON output, validated with zod.
- **`app/api/feedback/route.ts`** — `POST` streams markdown feedback (`text/plain` chunked response).
- **`app/api/extract-jd/route.ts`** — `POST { url }` → `{ title, text }` via `@mozilla/readability` + `jsdom`. Includes a basic SSRF guard.
- **`lib/anthropic.ts`** — model is `claude-opus-4-6`; one place to swap it.
- **`lib/prompts.ts`** — all prompt engineering. Tweak here to change feedback style.
- **`lib/profile.ts`** — reads `CLAUDE.md` (cached by mtime).

## Notes / limits

- Many big job sites (LinkedIn, Indeed) block automated fetching. The UI gracefully
  falls back to a "paste text instead" prompt when extraction fails.
- No DB — sessions live in React state only. Refresh = lost session.
- Vercel function timeouts: routes are configured with `maxDuration = 60` (questions/feedback)
  and `30` (extract-jd). Adjust for your plan.
