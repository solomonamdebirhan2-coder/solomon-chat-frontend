# Solomon Chat — Web Application

A modern, web-first AI chat application built with **Next.js, TypeScript, and FastAPI**. Solomon Chat provides account access, persistent conversations, chat history, and streamed AI responses through a clean, responsive interface.

> **Project status:** The frontend and API are maintained in separate repositories. AI provider availability depends on the backend configuration. Google and Microsoft sign-in require provider credentials to be configured on the API service before they can be used in production.

## Product overview

Solomon Chat is designed as a practical, extensible AI chat platform. The frontend communicates with the backend through a same-origin Next.js API proxy, keeping browser requests simple and avoiding direct browser-to-API CORS configuration.

### Features

- Email and password registration and sign-in
- Google and Microsoft sign-in UI and OAuth code-exchange flow (requires backend provider setup)
- Persistent browser session
- Create, view, and delete conversations
- Load conversation message history
- Stream assistant responses using Server-Sent Events (SSE)
- Responsive dark interface for desktop and mobile
- Same-origin API proxy with configurable backend URL

## Technology stack

| Area | Technology |
|---|---|
| Framework | Next.js App Router |
| Language | TypeScript |
| Styling | CSS / Tailwind tooling |
| API communication | Fetch API and Next.js route handler proxy |
| Authentication | Backend-issued bearer token; browser session storage |
| Hosting | Render Web Service |

## Repositories and deployment

- **Frontend:** [solomon-chat-frontend](https://github.com/solomonamdebirhan2-coder/solomon-chat-frontend)
- **Backend API:** [back-end-ai](https://github.com/solomonamdebirhan2-coder/back-end-ai)
- **Live frontend:** https://solomon-chat-frontend.onrender.com
- **Backend API:** https://solomon-chat-api.onrender.com

The frontend proxy forwards `/api/backend/*` requests to the backend service. The backend URL can be changed with `SOLOMON_CHAT_API_URL`.

## Requirements

- Node.js 20.9 or newer (Node.js 22 is recommended)
- npm
- A running Solomon Chat API, locally or remotely

## Run locally

```powershell
# Clone the repository
git clone https://github.com/solomonamdebirhan2-coder/solomon-chat-frontend.git
cd solomon-chat-frontend

# Install dependencies
npm ci

# Start the development server
npm run dev
```

Open http://localhost:3000.

Create `.env.local` in the project root when you need to use a different API host:

```env
SOLOMON_CHAT_API_URL=http://127.0.0.1:8000
NEXT_PUBLIC_AUTH_ORIGIN=http://127.0.0.1:8000
```

Restart the development server after changing environment variables. Do not commit `.env.local` or place private credentials in `NEXT_PUBLIC_*` variables.

## Authentication configuration

Email/password authentication is handled by the backend. Google and Microsoft authentication use the backend OAuth endpoints and a short-lived, one-time authorization code exchanged by the frontend for the normal application session.

Set the public API origin when deploying the frontend:

```env
NEXT_PUBLIC_AUTH_ORIGIN=https://solomon-chat-api.onrender.com
```

Google and Microsoft client IDs and client secrets must be configured on the **backend only**. Follow the backend README for provider-console setup and exact callback URLs. Never put OAuth client secrets in this repository or in browser-visible environment variables.

## API proxy

The Next.js route handler at `src/app/api/backend/[...path]/route.ts` forwards supported methods and request data to the configured backend. The browser uses relative `/api/backend/...` paths, so the backend host is not exposed in each client request.

## Quality checks

Run these commands before submitting changes:

```powershell
npm run lint
npx tsc --noEmit
npm run build
```

## Deployment on Render

The repository includes a Render Blueprint (`render.yaml`). The web service uses:

- Build command: `npm ci && npm run build`
- Start command: `npm run start -- --hostname 0.0.0.0 --port $PORT`
- `SOLOMON_CHAT_API_URL`: backend service URL
- `NEXT_PUBLIC_AUTH_ORIGIN`: public backend URL used to begin social sign-in

Connect the GitHub repository to Render and create or update the service from the Blueprint. Render can automatically deploy new commits from the configured branch.

## Security notes

- Never commit API keys, OAuth client secrets, passwords, access tokens, or `.env.local`.
- Keep provider secrets in the backend hosting environment only.
- Treat browser storage as accessible to scripts running in the browser; do not store provider secrets there.
- Use HTTPS for deployed frontend and API services.
- The backend remains responsible for authentication, authorization, validation, quotas, and data ownership.

## Project direction

Planned areas include richer conversation management, improved accessibility, voice and image experiences, and broader Amharic/English evaluation. Features should be considered complete only after implementation and testing in the deployed application.

## License

No license has been declared yet. All rights are reserved unless a license is added to this repository.
