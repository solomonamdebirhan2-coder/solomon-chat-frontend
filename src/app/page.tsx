/* eslint-disable react-hooks/set-state-in-effect */
"use client";

import Link from "next/link";
import { FormEvent, KeyboardEvent, useCallback, useEffect, useState } from "react";
import {
  AuthResponse, ChatMessage, Conversation, createConversation, deleteConversation,
  getConversations, getMessages, signIn, signUp, streamMessage,
  exchangeOAuthCode, startOAuth, UnauthorizedError,
} from "@/lib/api";

type StoredSession = { token: string; email: string };

export default function Home() {
  const [session, setSession] = useState<StoredSession | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [authMode, setAuthMode] = useState<"login" | "register">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [authBusy, setAuthBusy] = useState(false);
  const [authError, setAuthError] = useState("");
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeConversation, setActiveConversation] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [draft, setDraft] = useState("");
  const [loadingHistory, setLoadingHistory] = useState(false);
  const [sending, setSending] = useState(false);
  const [chatError, setChatError] = useState("");

  // One place that decides what an error means for the UI.
  // A 401 means the token expired or is invalid, so we sign out and explain why.
  // useCallback keeps the same function between renders, so effects can depend on it safely.
  const logout = useCallback(() => {
    localStorage.removeItem("solomon-chat-session");
    setSession(null);
    setConversations([]);
    setActiveConversation(null);
    setMessages([]);
    setDraft("");
    setChatError("");
  }, []);

  const handleError = useCallback((error: unknown, fallback: string) => {
    if (error instanceof UnauthorizedError) {
      logout();
      setAuthError(error.message);
      return;
    }
    setChatError(error instanceof Error ? error.message : fallback);
  }, [logout]);

  // Ctrl+K (Cmd+K on Mac) starts a new chat, matching the shortcut shown in the sidebar.
  useEffect(() => {
    function onKeyDown(event: globalThis.KeyboardEvent) {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setActiveConversation(null);
        setMessages([]);
        setDraft("");
        setChatError("");
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  useEffect(() => {
    let cancelled = false;
    const params = new URLSearchParams(window.location.search);
    const oauthCode = params.get("oauth_code");
    const oauthError = params.get("oauth_error");
    if (oauthCode || oauthError) {
      window.history.replaceState({}, "", window.location.pathname);
    }

    async function restoreSession() {
      try {
        if (oauthCode) {
          const result = await exchangeOAuthCode(oauthCode);
          const nextSession = { token: result.access_token, email: result.user.email };
          localStorage.setItem("solomon-chat-session", JSON.stringify(nextSession));
          if (!cancelled) {
            setSession(nextSession);
            setAuthError("");
          }
        } else {
          const saved = localStorage.getItem("solomon-chat-session");
          if (saved && !cancelled) setSession(JSON.parse(saved) as StoredSession);
          if (oauthError && !cancelled) setAuthError(oauthError);
        }
      } catch (error) {
        localStorage.removeItem("solomon-chat-session");
        if (!cancelled) {
          setAuthError(error instanceof Error ? error.message : "Social sign-in failed.");
        }
      } finally {
        if (!cancelled) setAuthReady(true);
      }
    }

    void restoreSession();
    return () => { cancelled = true; };
  }, []);

  useEffect(() => {
    if (!session) return;
    let cancelled = false;
    setLoadingHistory(true);
    getConversations(session.token)
      .then((items) => { if (!cancelled) setConversations(items); })
      .catch((error: unknown) => { if (!cancelled) handleError(error, "Could not load conversations."); })
      .finally(() => { if (!cancelled) setLoadingHistory(false); });
    return () => { cancelled = true; };
  }, [session, handleError]);

  useEffect(() => {
    if (!session || !activeConversation) {
      setMessages([]);
      return;
    }
    let cancelled = false;
    setLoadingHistory(true);
    getMessages(session.token, activeConversation)
      .then((items) => { if (!cancelled) setMessages(items); })
      .catch((error: unknown) => { if (!cancelled) handleError(error, "Could not load messages."); })
      .finally(() => { if (!cancelled) setLoadingHistory(false); });
    return () => { cancelled = true; };
  }, [session, activeConversation, handleError]);

  async function handleAuth(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setAuthError("");
    setAuthBusy(true);
    try {
      const result: AuthResponse = authMode === "login"
        ? await signIn(email.trim(), password)
        : await signUp(email.trim(), password);
      const nextSession = { token: result.access_token, email: result.user.email };
      localStorage.setItem("solomon-chat-session", JSON.stringify(nextSession));
      setSession(nextSession);
      setPassword("");
      setActiveConversation(null);
      setMessages([]);
      setChatError("");
    } catch (error) {
      setAuthError(error instanceof Error ? error.message : "Could not sign in.");
    } finally {
      setAuthBusy(false);
    }
  }

  function newChat() {
    setActiveConversation(null);
    setMessages([]);
    setDraft("");
    setChatError("");
  }

  async function removeConversation(id: string) {
    if (!session) return;
    try {
      await deleteConversation(session.token, id);
      setConversations((items) => items.filter((item) => item.id !== id));
      if (activeConversation === id) newChat();
    } catch (error) {
      handleError(error, "Could not delete conversation.");
    }
  }

  async function sendMessage(event?: FormEvent<HTMLFormElement>) {
    event?.preventDefault();
    const content = draft.trim();
    if (!content || !session || sending) return;
    setDraft("");
    setChatError("");
    setSending(true);

    const userId = "local-user-" + Date.now();
    const assistantId = "local-assistant-" + Date.now();
    setMessages((items) => [...items,
      { id: userId, role: "user", content, created_at: new Date().toISOString() },
      { id: assistantId, role: "assistant", content: "", created_at: new Date().toISOString() },
    ]);

    let conversationId = activeConversation;
    try {
      if (!conversationId) {
        const title = content.length > 48 ? content.slice(0, 45) + "..." : content;
        const created = await createConversation(session.token, title || "New conversation");
        conversationId = created.id;
        setActiveConversation(created.id);
        setConversations((items) => [created, ...items]);
      }
      await streamMessage(session.token, conversationId, content, (delta) => {
        setMessages((items) => items.map((item) =>
          item.id === assistantId ? { ...item, content: item.content + delta } : item
        ));
      });
      const savedMessages = await getMessages(session.token, conversationId);
      setMessages(savedMessages);
      setConversations(await getConversations(session.token));
    } catch (error) {
      handleError(error, "The message could not be sent.");
      if (error instanceof UnauthorizedError) return;
      // Don't leave an unsent message on screen looking as if it was saved:
      // put the text back in the composer so the user can retry, and show
      // only what the server actually stored.
      setDraft(content);
      if (conversationId) {
        try {
          setMessages(await getMessages(session.token, conversationId));
        } catch {
          setMessages((items) => items.filter((item) => item.id !== userId && item.id !== assistantId));
        }
      } else {
        setMessages([]);
      }
    } finally {
      setSending(false);
    }
  }

  function handleComposerKey(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      void sendMessage();
    }
  }

  if (!authReady) return <div className="auth-loading">Loading Solomon Chat...</div>;

  if (!session) {
    return (
      <main className="auth-screen">
        <form className="auth-card" onSubmit={handleAuth}>
          <div className="brand-mark auth-mark">S</div>
          <p className="eyebrow">YOUR AI WORKSPACE</p>
          <h1>{authMode === "login" ? "Welcome back" : "Create your account"}</h1>
          <p className="auth-description">Sign in to continue to Solomon Chat.</p>
          <div className="social-auth-buttons">
            <button type="button" className="social-auth-button" onClick={() => startOAuth("google")}>
              <span className="google-mark" aria-hidden="true">G</span>
              Continue with Google
            </button>
            <button type="button" className="social-auth-button" onClick={() => startOAuth("microsoft")}>
              <span className="microsoft-mark" aria-hidden="true"><i /><i /><i /><i /></span>
              Continue with Microsoft
            </button>
          </div>
          <div className="auth-divider"><span>OR USE EMAIL AND PASSWORD</span></div>
          <label htmlFor="email">Email address</label>
          <input id="email" type="email" autoComplete="email" required value={email}
            onChange={(event) => setEmail(event.target.value)} placeholder="you@example.com" />
          <label htmlFor="password">Password</label>
          <input id="password" type="password"
            autoComplete={authMode === "login" ? "current-password" : "new-password"}
            minLength={authMode === "login" ? 1 : 10} required value={password}
            onChange={(event) => setPassword(event.target.value)} placeholder="Enter your password" />
          {authError && <p className="error-message" role="alert">{authError}</p>}
          <button className="auth-submit" type="submit" disabled={authBusy}>
            {authBusy ? "Please wait..." : authMode === "login" ? "Sign in" : "Create account"}
          </button>
          <p className="auth-switch">
            {authMode === "login" ? "New to Solomon Chat?" : "Already have an account?"}{" "}
            <button type="button" onClick={() => {
              setAuthMode(authMode === "login" ? "register" : "login");
              setAuthError("");
            }}>{authMode === "login" ? "Create account" : "Sign in"}</button>
          </p>
          <p className="auth-footnote">Your account connects securely to the Solomon Chat API.</p>
          <Link className="auth-portfolio-link" href="/about">Explore the project and portfolio -&gt;</Link>
        </form>
      </main>
    );
  }

  const activeTitle = conversations.find((item) => item.id === activeConversation)?.title;

  return (
    <main className="app-shell">
      <aside className="sidebar">
        <div className="brand-row"><div className="brand-mark">S</div><span className="brand-name">Solomon Chat</span></div>
        <button className="new-chat-button" onClick={newChat}>
          <span className="plus-icon">+</span><span>New chat</span><kbd>Ctrl K</kbd>
        </button>
        <a className="nav-item about-nav-link" href="/about"><span>i</span> About this project</a>
        <div className="sidebar-section">
          <p className="section-label">YOUR SPACE</p>
          <div className="nav-item active" aria-current="page"><span>#</span> Chats</div>
        </div>
        <div className="history-section">
          <p className="section-label">RECENT CHATS</p>
          {loadingHistory && conversations.length === 0
            ? <p className="empty-history">Loading conversations...</p>
            : conversations.length === 0
              ? <p className="empty-history">Your conversations will appear here.</p>
              : conversations.map((conversation) => (
                <div className={"history-row " + (activeConversation === conversation.id ? "selected" : "")} key={conversation.id}>
                  <button className="history-item" onClick={() => setActiveConversation(conversation.id)}
                    title={conversation.title}>{conversation.title}</button>
                  <button className="delete-chat" onClick={() => void removeConversation(conversation.id)}
                    aria-label={"Delete " + conversation.title} title="Delete conversation">×</button>
                </div>
              ))}
        </div>
        <div className="sidebar-bottom">
          <div className="plan-note"><span className="plan-icon">S</span>
            <div><strong>Solomon Chat</strong><span>Connected to your account</span></div>
          </div>
          <div className="profile-row">
            <div className="avatar">S</div>
            <div className="profile-copy"><strong>My account</strong><span>{session.email}</span></div>
            <button className="icon-button" onClick={logout} title="Sign out" aria-label="Sign out">↪</button>
          </div>
        </div>
      </aside>

      <section className="chat-area">
        <header className="topbar">
          <div className="mobile-brand"><div className="brand-mark small">S</div><strong>Solomon Chat</strong></div>
          <div className="model-selector">Solomon AI <span className="preview-pill">BACKEND CONNECTED</span></div>
          <a className="topbar-about-link" href="/about">About</a>
          <button className="share-button" type="button" onClick={logout}>Sign out</button>
        </header>
        <div className="conversation-scroll">
          {messages.length === 0 ? (
            <div className="welcome">
              <div className="welcome-symbol">S</div>
              <p className="eyebrow">YOUR AI WORKSPACE</p>
              <h1>{activeTitle || <>What can I help<br className="desktop-break" /> you with today?</>}</h1>
              <p className="welcome-description">Think, learn, and build with Solomon Chat.</p>
              <div className="prompt-grid">
                {[
                  { icon: "01", title: "Learn something", prompt: "Explain a difficult topic in simple words." },
                  { icon: "02", title: "Write code", prompt: "Help me understand and write Python code." },
                  { icon: "03", title: "Plan a project", prompt: "Help me plan my next software project." },
                ].map((item) => (
                  <button className="prompt-card" key={item.title} onClick={() => setDraft(item.prompt)}>
                    <span className="prompt-icon">{item.icon}</span>
                    <span><strong>{item.title}</strong><small>{item.prompt}</small></span>
                    <span className="prompt-arrow">→</span>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="message-list">
              {messages.map((message) => (
                <article className={"message-row " + message.role} key={message.id}>
                  <div className={"message-avatar " + (message.role === "assistant" ? "assistant-avatar" : "user-avatar")}>
                    {message.role === "assistant" ? "S" : "You"}
                  </div>
                  <div className="message-content">
                    <div className="message-author">{message.role === "assistant" ? "Solomon AI" : "You"}</div>
                    <p>{message.content || (sending ? "Thinking..." : "")}</p>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
        {chatError && <p className="chat-error" role="alert">{chatError}</p>}
        <div className="composer-wrap">
          <form className="composer" onSubmit={sendMessage}>
            <textarea value={draft} onChange={(event) => setDraft(event.target.value)}
              onKeyDown={handleComposerKey} placeholder="Message Solomon Chat..." rows={1}
              aria-label="Message Solomon Chat" disabled={sending} />
            <div className="composer-toolbar">
              <div className="composer-tools"><span className="tool-hint">{sending ? "Solomon AI is responding..." : "Connected to Solomon Chat API"}</span></div>
              <div className="send-area">
                <span className="keyboard-hint">Enter to send · Shift + Enter for new line</span>
                <button className="send-button" type="submit" disabled={!draft.trim() || sending}
                  aria-label="Send message">{sending ? "…" : "↑"}</button>
              </div>
            </div>
          </form>
          <p className="disclaimer">AI responses use the configured backend provider. Demo mode may be enabled.</p>
        </div>
      </section>
    </main>
  );
}
