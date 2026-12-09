# Solomon Chat — Web Frontend

A Next.js frontend for the Solomon Chat API.

## Requirements

- Node.js 20.9 or newer
- npm
- Access to the deployed Solomon Chat API

## Run locally

```powershell
npm install
npm run dev
```

Open http://localhost:3000.

The frontend uses a same-origin Next.js API proxy at `/api/backend/*`. By default, it forwards requests to:

`https://solomon-chat-api.onrender.com`

To use another backend, create a local `.env.local` file:

```env
SOLOMON_CHAT_API_URL=https://your-api-host.example
```

Restart the development server after changing environment variables. Do not commit `.env.local` or secrets.

## Current features

- Account registration and sign in
- Session persistence in the browser
- Conversation list and deletion
- Conversation history
- Server-sent streaming responses
- Responsive dark chat interface
- Same-origin API proxy to avoid browser CORS configuration

## Backend

The API is maintained separately in [back-end-ai](https://github.com/solomonamdebirhan2-coder/back-end-ai).

The deployed backend currently uses its configured provider. If it is set to `mock`, responses are demo responses rather than a live commercial AI model.

## Quality checks

```powershell
npm run lint
npx tsc --noEmit
npm run build
```

## Deploy on Render

The repository includes a `render.yaml` Blueprint for a free Render Node.js web service. Connect this repository to Render and create the Blueprint service. The service builds with `npm ci && npm run build`, starts with the Render-provided `PORT`, and proxies API requests to the deployed Solomon Chat backend.

## Sign-in options

The login screen supports email and password, Google, and Microsoft. Social sign-in starts at the backend OAuth endpoints and returns a short-lived, one-use code to the frontend; the frontend exchanges that code for the normal Solomon Chat session token.

Set this public frontend variable if the API host changes:

```env
NEXT_PUBLIC_AUTH_ORIGIN=https://solomon-chat-api.onrender.com
```

Google and Microsoft app credentials belong only in the backend Render environment settings. Register the callback URLs shown in the backend README. Do not put client secrets in this frontend project.
