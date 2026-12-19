**Language:** **English** | [简体中文](README.zh-CN.md) | [繁體中文](README.zh-Hant.md) | [日本語](README.ja.md)

# See AI

[![License](https://img.shields.io/badge/license-MIT-green)](LICENSE)
[![Next.js](https://img.shields.io/badge/Next.js-16-black)](https://nextjs.org/)
[![CI](https://github.com/dreamnight16/see-ai/actions/workflows/ci.yml/badge.svg)](https://github.com/dreamnight16/see-ai/actions/workflows/ci.yml)
[![Online](https://img.shields.io/badge/online-learn.dreamnight.net.cn-59AAA5)](https://learn.dreamnight.net.cn)

An introductory AI course for university students outside computer science. The intended reader is not a programmer; it is someone who has a chat app on their phone and has mostly used it for casual conversation.

The course does not teach model internals. It works on one practical outcome: helping a person who can chat with AI finish a real task once — coursework, a paper, a presentation, a résumé, a student club activity, an English exam — and recognise when AI is the wrong tool.

Two tracks cover newer material: **AI agents** (from answering questions to carrying out a task) and **keeping up** (reasoning models, multimodality, AI search, video generation, robotics, and how to separate engineering from hype).

> The earlier “DreamNight’s coding course” still exists. It is now one track (AI coding, 22 lessons) alongside nine others.

Screenshots below come from the production build (`npm run build` then `npm run start`), captured at 1440×900 and 390×844 against the current repository data. The interface follows DreamNight Design Language 4.0 (Arknights interface language): paper light surface, ink top bar and footer, square geometry, no shadows or gradients. The earlier 3.0 screenshots are kept under `docs/archive/dndl-3-readme/` as the before baseline.

![See AI home page with the course ledger and repository-backed counts](docs/screenshots/dndl4/home-1440.png)

*The home page. The course ledger and every count are read from repository data, not hard-coded.*

![Lesson page with the chapter rail, lesson title and reading column](docs/screenshots/dndl4/lesson-1440.png)

*Lesson page. Chapter rail, lesson metadata and the reading column; the archive-style reading column has no dashboard chrome around the text.*

![Dashboard page with the local level card, statistics and charts](docs/screenshots/dndl4/dashboard-1440.png)

*Dashboard. Level, streak and badges come from localStorage on this device; there is no account and no leaderboard.*

![Prompt practice page with the scenario picker and prompt editor](docs/screenshots/dndl4/practice-1440.png)

*Prompt practice. Pick a scenario, write the prompt, then run the local rule check.*

![390 px mobile layout of the home page](docs/screenshots/dndl4/home-390.png)

*390 px layout. The top bar collapses into a drawer; controls stay inside the viewport, with no horizontal scrolling.*

![390 px mobile layout of the lesson page](docs/screenshots/dndl4/lesson-390.png)

*390 px lesson layout. The chapter rail becomes a drawer; the reading column and tables remain inside the viewport.*
---

## Ten tracks, 76 lessons

| Track | Lessons | What it covers |
|------|--------|----------|
| Understanding AI | 5 | What it is, what it can do, and why some people find it useless |
| **Using AI at university** | **8** | Assignments, papers, exams, clubs, presentations, résumés, language exams |
| Using it reliably | 6 | Hallucination, verification, privacy, AI scams, copyright, when not to use it |
| Advanced prompting | 6 | Role, context, thinking first, supplied material, workflows |
| **AI agents** | **6** | What an agent is, which phone apps have one, tool calls and MCP, automation, failure handling |
| **Keeping up** | **6** | Reasoning models, multimodality, AI search and knowledge bases, video generation, robotics, hype detection |
| Content creation | 6 | Images, posters, voice, short video, public accounts, small tools |
| Internships and office work | 6 | Reports, spreadsheet formulas, slides, meeting notes, workplace communication |
| Daily life | 5 | Notifications, itineraries, translation, preparing for a family hospital visit, packing |
| AI coding | 22 | From web basics to deployment, driven by natural language |

The lesson table lives in `lib/lessons.ts`, tracks in `lib/tracks.ts`, and lesson text in `content/lessons/<id>.md`.

---

## Three features that do not need an AI provider

This is the main constraint of the current version: **the course, the prompt practice, and the glossary work without an API key or a call to an external AI service.** Learning progress, quiz results, XP, and badges are stored only in this browser’s `localStorage`; there is no account, no login, and no cloud sync.

### Prompt practice `/practice`

Twelve real scenarios (a water outage notice, leave request, travel plan, homework help, Excel summary, weekly report, poster, claim verification, customer information, and three agent scenarios: research, automation, and rules for an agent that acts externally). You write your own prompt, a local rule engine scores it immediately, and it names the parts you left out.

The scoring logic is in `lib/prompt-coach.ts`. It has twenty-two detectors: audience, length, tone, format, context, examples, variants, asking the model to ask first, asking it not to invent, private information, vague wording, and so on. It is rule-based, deterministic, and covered by tests.

### Prompt library `/prompts`

45 prompts in nine categories, including an “agents” category (ask for a plan first, state the constraints, ask the agent to verify its own work, turn a repeated task into instructions). Replace the text in square brackets with your own details.

### AI glossary `/glossary`

68 terms in six groups. One group covers newer vocabulary: tool calls, computer use, multi-agent systems, reasoning models, world models, embodied AI, context engineering, and on-device models. Each entry has a plain-language explanation, an everyday analogy, and one common way to be misled.

There is also `/start`: four questions that produce a suggested learning order.

### Weekly trends `/trends`

Every Monday a crawler scans papers, models, and trending lists for repeated AI terms, then commits the result to the repository.

**One rule: the crawler must not write explanations.** It only produces candidate terms, occurrence counts, and source links. The page labels them as machine-collected and not yet explained. Every glossary explanation is still written and reviewed by a person; unreviewed machine text is not published as an explanation.

The crawler reuses two other repositories:

| Repository | What is reused |
|------|----------|
| [chinese-scraper-utils](https://github.com/dreamnight16/chinese-scraper-utils) | Weibo/Zhihu/Hacker News collection, user-agent pool, rate limiting, stable IDs; this repository registers Hugging Face daily papers and arXiv as sources through its `register_scraper` |
| [weekly-hotspot](https://github.com/dreamnight16/weekly-hotspot) | The “collect multiple sources → deduplicate → filter → emit JSON + Markdown report” pipeline, and the scheduled-commit workflow pattern |

There are five sources: Hugging Face daily papers, arXiv cs.AI, Hacker News, Weibo hot search, and Zhihu hot list. A failing source is recorded but does not stop the run; the report says which sources returned nothing that week.

```bash
pip install -r scripts/trends/requirements.txt
python -m pytest scripts/trends -q   # 24 pure-function tests, no network
python scripts/trends/crawl.py       # same as npm run trends
```

It writes three files:

- `data/trends/latest.json` — read by the site
- `data/trends/<YYYY-Www>.md` — the human-readable weekly report, focused on which glossary terms to add
- `data/trends/seen.json` — the first week each term appeared; append-only

---

## What is included

- **76 structured lessons** across 10 tracks (about 14 hours; estimated lesson time totals 812 minutes); follow the order or jump around
- **22 chapter quizzes** that ask how to use a tool, not how to recite terminology
- **Offline prompt practice** with rule-based feedback and no configuration
- **Prompt library and glossary**, both searchable and copyable
- **Weekly trends** (`/trends`): one automated collection per week, with candidate terms and sources only
- **Learning guide** with four questions
- **Gamification**: XP, levels, streaks, and 14 badges
- **Learning dashboard**: progress, activity heatmap, skill radar
- **Optional learning assistant**: OpenAI-compatible or Anthropic endpoints (DeepSeek, OpenAI, Claude) with an optional fallback model
- **PWA**: installable; visited pages and static assets are cached for offline use

### Code exercises with behaviour checks

Six lessons include an in-browser code exercise. In total they have nine checks. The page runs the learner’s HTML and JavaScript in a hidden `sandbox="allow-scripts"` iframe, then observes the result:

- a heading’s computed colour changed
- a button click does something observable (an alert, a DOM change, or visible text change)
- the same counter button increments twice
- the page background has a gradient
- a card has a radius and a shadow
- a skills list contains at least two items
- a to-do item can be added and removed through the real controls
- a countdown reaches 1 and then 0
- reset returns the countdown to 0

The checks live in `lib/exercise-checks.ts` and are run in jsdom by `lib/__tests__/exercise-checks.test.ts`. The same function is serialised into the iframe, so the browser and the tests do not use two different implementations.

This is a behaviour check, not a code-quality grade. It cannot tell whether the code is readable, accessible, or correct outside the sandbox. The six exercises are the only ones with this kind of check; the other lessons use readings and quizzes.

### Attention visualisation `/visualizations`

The visualisation page has five interactive demonstrations. Four explain the vibe-coding flow, token-by-token generation, the DOM tree, and the CSS box model.

The fifth computes attention from actual matrices. It shows scaled dot-product attention step by step: `QKᵀ / √d_k`, a numerically stable softmax, the row weights, and the weighted sum with `V`. You can switch between two hand-written examples, choose a query token, and move the first component of that query with a range input. Every number on the page is recomputed locally by `lib/attention.ts`; there is no API call and no trained model.

The Q/K/V values are hand-set examples for teaching. They are not model weights, and the page does not claim to reproduce a trained model’s behaviour. The softmax implementation is checked against a fixture generated by an independent PyTorch reference in the separate `cpp-transformer` project, with a `1e-6` tolerance.

The controls are native `select`, `button`, and `input[type=range]` elements, so they work with a keyboard. The layout stacks on narrow screens and tables scroll horizontally when needed.

---

## Quick start

```bash
npm install
cp .env.example .env   # optional; without it the assistant is shown as unavailable
npm run dev
```

Open http://localhost:3000.

> If you do not want to use a terminal, the hosted version is at https://learn.dreamnight.net.cn.

### Docker

```bash
docker compose up -d
```

---

## Optional: learning assistant

Lessons, exercises, quizzes, the prompt library, and the glossary do not need an API key. Only the assistant at the bottom of the page does:

```env
AI_PROVIDER=openai-compatible
AI_MODEL=deepseek-chat
AI_API_KEY=sk-...
AI_BASE_URL=https://api.deepseek.com/v1
```

Fallback models, authentication tokens, rate limits, and other options are documented in `.env.example`.

---

## Development

```bash
npm run dev        # development server
npm run typecheck  # tsc --noEmit
npm test           # unit tests (vitest)
npm run lint       # ESLint
npm run build      # production build
```

### Key directories

```
app/
  page.tsx                  home: track cards and the full lesson table
  lesson/[id]/page.tsx      lesson page (text, exercise, quiz, optional assistant)
  visualizations/           five interactive demonstrations
  prompts/                  prompt library
  practice/                 prompt practice
  glossary/                 AI glossary
  start/                    four-question learning guide
  trends/                   weekly trends (reads data/trends/latest.json)
components/
  visualizations/           flow, token stream, DOM tree, box model, attention
  exercise/CodeExercise.tsx exercise editor and sandbox runner
  practice/PromptLab.tsx    prompt practice interactions
  prompts/PromptLibrary.tsx prompt library interactions
  glossary/                 glossary interactions
  StartWizard.tsx           learning guide
lib/
  tracks.ts                 ten tracks
  lessons.ts                the 76-lesson table
  attention.ts              transpose, matmul, softmax, scaled dot-product attention
  exercise-checks.ts        behaviour checks for the six code exercises
  prompt-coach.ts           offline prompt scoring engine
  prompt-library.ts         45 prompts in 9 categories
  glossary.ts               68 terms in 6 groups
  practice-scenarios.ts     practice scenarios
  quiz-data.ts              older quizzes plus the track quiz index
  quiz-data-ai.ts           20 quizzes for the newer tracks
  achievements.ts           14 badges
  adaptive.ts               learning recommendations
  progress.ts               learning progress (schema v3)
  trends.ts                 weekly trend report loading and validation
scripts/trends/             trend crawler (Python)
  crawl.py                  entry point
  sources.py                five sources, reusing chinese-scraper-utils
  keywords.py               decides whether a headline is AI-related
  terms.py                  candidate extraction, watch list, glossary reconciliation
content/lessons/            76 lesson texts
data/trends/                weekly output committed by the scheduled job
```

### Adding a lesson

1. Write `content/lessons/<id>.md` (no H1; the page renders the title)
2. Add a row in `lib/lessons.ts`
3. Run `npm test`; `lib/__tests__/curriculum.test.ts` checks that every lesson has text, that prerequisites exist, and that the track is valid

---

## Known limitations

- Behaviour checks run the exercise in a browser sandbox and inspect DOM/computed styles. They do not evaluate code quality, accessibility, or whether the same code works outside that sandbox.
- Only six exercises have automated behaviour checks. The rest of the course is text and quizzes.
- The attention demo uses hand-written matrices. It demonstrates the formula but is not a trained model and makes no request to one.
- The test suite runs in jsdom, not a real browser. Browser layout, keyboard behaviour, and the production build still need the manual route and rendering checks described in the repository workflow; they are not covered by `npm test`.
- The trends crawler depends on external sites. A source can disappear, rate-limit, or change markup; the report records failures but cannot repair them.

## Tech stack

**Site**: Next.js 16 + React 19 + TypeScript (strict) · Tailwind CSS v4 · AI SDK (multiple providers) · Vitest · lucide-react · react-markdown

**Crawler**: Python 3.11+ · chinese-scraper-utils · httpx · pytest. Python is only needed for `scripts/trends`; the site itself does not need it.

## Deployment

Push to GitHub and import the repository in Vercel; environment variables are optional. Docker Compose also works.

## License

MIT

---

<div align="center">

**Language / 语言 / 言語**

[**English**](README.md) | [**简体中文**](README.zh-CN.md) | [**繁體中文**](README.zh-Hant.md) | [**日本語**](README.ja.md)

</div>
