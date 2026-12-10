# Solomon Chat — Web Application

[![Frontend CI](https://github.com/solomonamdebirhan2-coder/solomon-chat-frontend/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/solomonamdebirhan2-coder/solomon-chat-frontend/actions/workflows/ci.yml)
[![Live application](https://img.shields.io/badge/demo-live%20on%20Render-46a56b)](https://solomon-chat-frontend.onrender.com)
[![Backend API](https://img.shields.io/badge/API-FastAPI-009688)](https://solomon-chat-api.onrender.com/health)

A modern, web-first AI chat application built with **Next.js, React, and TypeScript**, backed by a layered **FastAPI** service. Solomon Chat demonstrates account access, persistent conversations, chat history, and streamed assistant responses through a responsive interface.

> **Project status:** This is a deployed portfolio MVP. AI provider availability depends on backend configuration and provider quotas. Google and Microsoft sign-in flows require production OAuth credentials before they can be used by end users.

## Live project

| Resource | Link |
|---|---|
| Web application | https://solomon-chat-frontend.onrender.com |
| Backend health | https://solomon-chat-api.onrender.com/health |
| Backend readiness | https://solomon-chat-api.onrender.com/ready |
| Backend case study | [PORTFOLIO_CASE_STUDY.md](https://github.com/solomonamdebirhan2-coder/back-end-ai/blob/feature/practice/docs/PORTFOLIO_CASE_STUDY.md) |
| Frontend source | https://github.com/solomonamdebirhan2-coder/solomon-chat-frontend |
| Backend source | https://github.com/solomonamdebirhan2-coder/back-end-ai |
| Developer profile | https://github.com/solomonamdebirhan2-coder |

## Product capabilities

- Email and password registration and sign-in.
- Google and Microsoft sign-in UI and OAuth code-exchange flow (backend provider setup required).
- Persistent browser session.
- Create, view, and delete conversations.
- Load conversation message history.
- Stream assistant responses using Server-Sent Events (SSE).
- Responsive interface for desktop and mobile.
- Same-origin API proxy between the browser and backend.

## Architecture at a glance

```text
Browser
  │
  ▼
Next.js App (React + TypeScript)
  │
  ▼
Next.js API Proxy
  │
  ▼
FastAPI Backend
  ├── Authentication and API routes
  ├── Application services
  ├── AI provider interface
  │     ├── Mock adapter
  │     ├── Google Gemini adapter
  │     ├── Anthropic adapter
  │     └── OpenAI adapter
  └── Repositories → SQLAlchemy → PostgreSQL
```

The frontend communicates through a same-origin Next.js API proxy. The backend owns authentication, authorization, validation, AI-provider calls, usage safeguards, and data access.

## Technology stack

| Area | Technology |
|---|---|
| Frontend | Next.js App Router, React, TypeScript |
| Styling | CSS and Tailwind tooling |
| Backend | Python, FastAPI, Pydantic |
| Database | PostgreSQL, SQLAlchemy, Alembic |
| Authentication | Backend-issued bearer token, Argon2, JWT, OpenID Connect |
| AI integration | Provider interface and vendor adapters |
| Quality | pytest, ESLint, TypeScript, GitHub Actions |
| Deployment | Render |

## Run locally

### Requirements

- Node.js 20.9 or newer (Node.js 22 recommended)
- npm
- A running Solomon Chat API, locally or remotely

### Setup

```powershell
git clone https://github.com/solomonamdebirhan2-coder/solomon-chat-frontend.git
cd solomon-chat-frontend
npm ci
npm run dev
```

Open http://localhost:3000.

Create `.env.local` in the project root when using a different API host:

```env
SOLOMON_CHAT_API_URL=http://127.0.0.1:8000
NEXT_PUBLIC_AUTH_ORIGIN=http://127.0.0.1:8000
```

Restart the development server after changing environment variables. Never commit `.env.local` or place private credentials in `NEXT_PUBLIC_*` variables.

## Quality checks

Run all checks before submitting changes:

```powershell
npm ci
npm run lint
npx tsc --noEmit
npm run build
```

GitHub Actions runs these checks on pushes and pull requests to `main`.

## Deployment

The repository includes a Render Blueprint (`render.yaml`). The web service uses:

- Build command: `npm ci && npm run build`
- Start command: `npm run start -- --hostname 0.0.0.0 --port $PORT`
- `SOLOMON_CHAT_API_URL`: backend service URL
- `NEXT_PUBLIC_AUTH_ORIGIN`: public backend URL used to begin social sign-in

Render can automatically deploy new commits from the configured branch.

## Authentication and security

- Email/password authentication is handled by the backend.
- Google and Microsoft use backend OAuth endpoints and a short-lived, one-time authorization code exchanged for the normal application session.
- Google and Microsoft client IDs and client secrets belong on the backend only.
- Never commit API keys, OAuth secrets, passwords, access tokens, or `.env.local`.
- Browser storage is accessible to scripts running in the browser; do not store provider secrets there.
- The backend remains responsible for authorization, validation, quotas, and data ownership.

## Known limitations

- AI responses depend on the active provider, configured credentials, and available quota. A provider rate limit can temporarily prevent real model responses even when the application itself is online.
- The mock adapter is a development/demo fallback; it is not a real language model.
- Social sign-in is not production-ready until valid Google and Microsoft credentials and callback settings are configured on the backend.
- This MVP is not intended for confidential or high-risk organizational data.

See the [backend portfolio case study](https://github.com/solomonamdebirhan2-coder/back-end-ai/blob/feature/practice/docs/PORTFOLIO_CASE_STUDY.md) for architecture, verification evidence, current limitations, and future direction.

## Project direction

Future work may include improved accessibility, stronger session protections, expanded English/Amharic evaluation, and voice/image experiences. An organization-assistant phase would require separate requirements for organizations, membership, roles, permissions, knowledge sources, auditability, and data isolation. These are not claimed as completed features.

## Maintainer profile

The [GitHub profile README template](GITHUB_PROFILE_README_TEMPLATE.md) is prepared as a starting point for the special profile repository named `solomonamdebirhan2-coder`.

## License

No license has been declared yet. All rights are reserved unless a license is added to this repository.
