"use client";

import { FormEvent, KeyboardEvent, useState } from "react";

type Message = { id: number; role: "user" | "assistant"; content: string };

const starterPrompts = [
  { icon: "✦", title: "Learn something", prompt: "Explain a difficult topic in simple words." },
  { icon: "⌘", title: "Write code", prompt: "Help me understand and write Python code." },
  { icon: "▤", title: "Plan a project", prompt: "Help me plan my next software project." },
];

export default function Home() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [draft, setDraft] = useState("");
  const [nextId, setNextId] = useState(1);

  function sendMessage(event?: FormEvent) {
    event?.preventDefault();
    const content = draft.trim();
    if (!content) return;

    setMessages((current) => [
      ...current,
      { id: nextId, role: "user", content },
      {
        id: nextId + 1,
        role: "assistant",
        content:
          "Your message is visible in the frontend preview. The next step is connecting this chat to the Solomon Chat API so it can generate real AI responses.",
      },
    ]);
    setNextId((current) => current + 2);
    setDraft("");
  }

  function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      sendMessage();
    }
  }

  function startNewChat() {
    setMessages([]);
    setDraft("");
  }

  return (
    <main className="app-shell">
      <aside className="sidebar">
        <div className="brand-row">
          <div className="brand-mark">S</div>
          <span className="brand-name">Solomon Chat</span>
          <button className="icon-button sidebar-toggle" aria-label="Close sidebar">☰</button>
        </div>

        <button className="new-chat-button" onClick={startNewChat}>
          <span className="plus-icon">＋</span>
          <span>New chat</span>
          <kbd>⌘ K</kbd>
        </button>

        <div className="sidebar-section">
          <p className="section-label">YOUR SPACE</p>
          <button className="nav-item active"><span>◷</span> Chats</button>
          <button className="nav-item"><span>⌕</span> Search chats</button>
        </div>

        <div className="history-section">
          <p className="section-label">RECENT</p>
          {messages.length > 0 ? (
            <button className="history-item" onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}>
              {messages.find((message) => message.role === "user")?.content ?? "New conversation"}
            </button>
          ) : (
            <p className="empty-history">Your conversations will appear here.</p>
          )}
        </div>

        <div className="sidebar-bottom">
          <div className="plan-note">
            <span className="plan-icon">✧</span>
            <div>
              <strong>Solomon Chat</strong>
              <span>Personal AI workspace</span>
            </div>
          </div>
          <div className="profile-row">
            <div className="avatar">S</div>
            <div className="profile-copy"><strong>Solomon</strong><span>Personal account</span></div>
            <button className="icon-button" aria-label="Account menu">•••</button>
          </div>
        </div>
      </aside>

      <section className="chat-area">
        <header className="topbar">
          <div className="mobile-brand"><div className="brand-mark small">S</div><strong>Solomon Chat</strong></div>
          <div className="model-selector">Solomon AI <span className="preview-pill">PREVIEW</span><span className="chevron">⌄</span></div>
          <button className="share-button" type="button" title="Share is coming soon">↗ <span>Share</span></button>
        </header>

        <div className="conversation-scroll">
          {messages.length === 0 ? (
            <div className="welcome">
              <div className="welcome-symbol">✳</div>
              <p className="eyebrow">YOUR AI WORKSPACE</p>
              <h1>What can I help<br className="desktop-break" /> you with today?</h1>
              <p className="welcome-description">Think, learn, and build with Solomon Chat.</p>

              <div className="prompt-grid">
                {starterPrompts.map((item) => (
                  <button className="prompt-card" key={item.title} onClick={() => setDraft(item.prompt)}>
                    <span className="prompt-icon">{item.icon}</span>
                    <span><strong>{item.title}</strong><small>{item.prompt}</small></span>
                    <span className="prompt-arrow">↗</span>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="message-list">
              {messages.map((message) => (
                <article className={`message-row ${message.role}`} key={message.id}>
                  <div className={message.role === "assistant" ? "message-avatar assistant-avatar" : "message-avatar user-avatar"}>
                    {message.role === "assistant" ? "✳" : "S"}
                  </div>
                  <div className="message-content">
                    <div className="message-author">{message.role === "assistant" ? "Solomon AI" : "You"}</div>
                    <p>{message.content}</p>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>

        <div className="composer-wrap">
          <form className="composer" onSubmit={sendMessage}>
            <textarea
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Message Solomon Chat..."
              rows={1}
              aria-label="Message Solomon Chat"
            />
            <div className="composer-toolbar">
              <div className="composer-tools">
                <button type="button" className="tool-button" title="Attachments are coming soon">＋</button>
                <span className="tool-hint">Tools coming soon</span>
              </div>
              <div className="send-area">
                <span className="keyboard-hint">Enter to send · Shift + Enter for new line</span>
                <button className="send-button" type="submit" disabled={!draft.trim()} aria-label="Send message">↑</button>
              </div>
            </div>
          </form>
          <p className="disclaimer">Preview mode · AI responses will work after API connection.</p>
        </div>
      </section>
    </main>
  );
}
