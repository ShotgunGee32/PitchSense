# PitchSense

**Arsenal Performance Intelligence — Prototype**

A natural-language query tool for football analysis. Ask a plain-English question about a team's current season, get an instant answer grounded in real match data — no manual digging through stats sheets.

Built as a working prototype demonstrating the kind of tool described in Arsenal FC's Research Engineer posting: automating routine analysis tasks and turning raw data into coach-ready insight.

## What it does

- Ask questions like *"What's Arsenal's form over the last 5 matches?"* or *"How does Arsenal score at home vs away this season?"*
- Answers are generated from live Premier League data, not static reports
- Always-visible snapshot panel: current league position, last 5 form, next fixture
- A few pre-built "smart query" shortcuts for a fast, polished demo

## Tech stack

- **Frontend:** React + Vite
- **Hosting:** Vercel (static frontend + serverless API route)
- **Data:** football-data.org (free tier, Premier League)
- **AI:** Anthropic API (Claude) — reasons over the fetched match data to generate the answer

This build is intentionally full-stack/JavaScript to move fast as a prototype. It does not yet include a Python/PyData/deep-learning-framework layer — see **Roadmap** below.

## Setup

1. Clone the repo
2. `npm install`
3. Get a free API key at [football-data.org](https://www.football-data.org/client/register)
4. Get an API key at [console.anthropic.com](https://console.anthropic.com)
5. Add both as environment variables in your Vercel project settings:
   - `FOOTBALL_DATA_API_KEY`
   - `ANTHROPIC_API_KEY`
6. Deploy to Vercel — no additional config needed, `/api` routes work zero-config with Vite

## Project structure
