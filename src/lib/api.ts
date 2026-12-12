export type User = { id: string; email: string };
export type AuthResponse = { access_token: string; token_type: string; user: User };
export type Conversation = {
  id: string;
  title: string;
  created_at: string;
  updated_at: string;
};
export type ChatMessage = {
  id: string;
  role: "user" | "assistant";
  content: string;
  created_at?: string;
};

const API_ROOT = "/api/backend";

/** Thrown when the API rejects the token (expired or invalid), so the UI can sign the user out. */
export class UnauthorizedError extends Error {
  constructor(message = "Your session has expired. Please sign in again.") {
    super(message);
    this.name = "UnauthorizedError";
  }
}
const AUTH_ORIGIN =
  process.env.NEXT_PUBLIC_AUTH_ORIGIN ?? "https://solomon-chat-api.onrender.com";

async function request<T>(
  path: string,
  token?: string,
  init: RequestInit = {},
): Promise<T> {
  const headers = new Headers(init.headers);
  if (init.body && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }
  if (token) headers.set("Authorization", `Bearer ${token}`);

  const response = await fetch(`${API_ROOT}${path}`, {
    ...init,
    headers,
    cache: "no-store",
  });

  if (response.status === 401 && token) throw new UnauthorizedError();
  if (!response.ok) {
    let message = `Request failed (${response.status})`;
    try {
      const data = (await response.json()) as { detail?: string };
      if (data.detail) message = data.detail;
    } catch {
      // Keep the status-based message when the response is not JSON.
    }
    throw new Error(message);
  }

  if (response.status === 204) return undefined as T;
  return (await response.json()) as T;
}

export function startOAuth(provider: "google" | "microsoft") {
  window.open(`${AUTH_ORIGIN}/v1/auth/${provider}`, "_self");
}

export function exchangeOAuthCode(code: string) {
  return request<AuthResponse>("/v1/auth/oauth/exchange", undefined, {
    method: "POST",
    body: JSON.stringify({ code }),
  });
}

export function signIn(email: string, password: string) {
  return request<AuthResponse>("/v1/auth/login", undefined, {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });
}

export function signUp(email: string, password: string) {
  return request<AuthResponse>("/v1/auth/register", undefined, {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });
}

export function getConversations(token: string) {
  return request<Conversation[]>("/v1/conversations", token);
}

export function createConversation(token: string, title = "New conversation") {
  return request<Conversation>("/v1/conversations", token, {
    method: "POST",
    body: JSON.stringify({ title }),
  });
}

export function getMessages(token: string, conversationId: string) {
  return request<ChatMessage[]>(
    `/v1/conversations/${encodeURIComponent(conversationId)}/messages`,
    token,
  );
}

export function deleteConversation(token: string, conversationId: string) {
  return request<void>(
    `/v1/conversations/${encodeURIComponent(conversationId)}`,
    token,
    { method: "DELETE" },
  );
}

export async function streamMessage(
  token: string,
  conversationId: string,
  content: string,
  onDelta: (text: string) => void,
) {
  const response = await fetch(
    `${API_ROOT}/v1/conversations/${encodeURIComponent(conversationId)}/messages/stream`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
        Accept: "text/event-stream",
      },
      body: JSON.stringify({ content }),
      cache: "no-store",
    },
  );

  if (response.status === 401) throw new UnauthorizedError();
  if (!response.ok) {
    let message = `Message failed (${response.status})`;
    try {
      const data = (await response.json()) as { detail?: string };
      if (data.detail) message = data.detail;
    } catch {
      // Keep fallback message.
    }
    throw new Error(message);
  }

  if (!response.body) throw new Error("The server did not return a message stream.");

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  let complete = false;

  while (true) {
    const { value, done } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    const events = buffer.split("\n\n");
    buffer = events.pop() ?? "";

    for (const event of events) {
      const line = event.split("\n").find((part) => part.startsWith("data:"));
      if (!line) continue;
      const payload = JSON.parse(line.slice(5).trim()) as {
        delta?: string;
        done?: boolean;
        error?: string;
      };
      if (payload.delta) onDelta(payload.delta);
      if (payload.error) throw new Error(payload.error);
      if (payload.done) complete = true;
    }
  }

  if (!complete) throw new Error("The response stream ended before completion.");
}
