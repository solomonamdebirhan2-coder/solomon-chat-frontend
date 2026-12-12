import { NextRequest } from "next/server";

const API_BASE_URL =
  process.env.SOLOMON_CHAT_API_URL ?? "https://solomon-chat-api.onrender.com";

// Optional. When set (and the API has the same TRUSTED_PROXY_SECRET), we tell the API
// the real browser IP so its login rate limit is per user instead of per proxy.
const PROXY_SHARED_SECRET = process.env.PROXY_SHARED_SECRET;

/**
 * The visitor's IP as reported by Render's edge. Cloudflare overwrites these
 * headers, so unlike X-Forwarded-For a visitor cannot pre-fill them.
 */
function browserIp(request: NextRequest): string | null {
  for (const name of ["cf-connecting-ip", "true-client-ip"]) {
    const value = request.headers.get(name)?.trim();
    if (value) return value;
  }
  return null;
}

type RouteContext = {
  params: Promise<{ path: string[] }>;
};

async function proxyRequest(request: NextRequest, context: RouteContext) {
  const { path } = await context.params;
  const incomingUrl = new URL(request.url);
  const targetUrl = `${API_BASE_URL.replace(/\/$/, "")}/${path.join("/")}${incomingUrl.search}`;

  const headers = new Headers();
  for (const name of ["authorization", "content-type", "accept", "x-request-id"]) {
    const value = request.headers.get(name);
    if (value) headers.set(name, value);
  }

  if (PROXY_SHARED_SECRET) {
    const ip = browserIp(request);
    if (ip) {
      headers.set("x-proxy-secret", PROXY_SHARED_SECRET);
      headers.set("x-client-ip", ip);
    }
  }

  try {
    const upstream = await fetch(targetUrl, {
      method: request.method,
      headers,
      body: ["GET", "HEAD"].includes(request.method) ? undefined : await request.arrayBuffer(),
      cache: "no-store",
      signal: request.signal,
    });

    const responseHeaders = new Headers();
    for (const name of ["content-type", "cache-control", "x-request-id", "retry-after"]) {
      const value = upstream.headers.get(name);
      if (value) responseHeaders.set(name, value);
    }

    return new Response(upstream.body, {
      status: upstream.status,
      headers: responseHeaders,
    });
  } catch {
    return Response.json(
      { detail: "Could not connect to the Solomon Chat API. Please try again." },
      { status: 502 },
    );
  }
}

export const GET = proxyRequest;
export const POST = proxyRequest;
export const DELETE = proxyRequest;
