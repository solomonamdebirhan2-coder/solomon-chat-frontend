import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "About Solomon Chat | Project & Engineering Portfolio",
  description:
    "Explore Solomon Chat: a full-stack AI chat application built with Next.js, TypeScript, FastAPI, PostgreSQL, and pluggable AI providers.",
};

const technologies = [
  "Python",
  "FastAPI",
  "Pydantic",
  "SQLAlchemy",
  "Alembic",
  "PostgreSQL",
  "Next.js",
  "React",
  "TypeScript",
  "GitHub Actions",
  "Render",
];

const capabilities = [
  {
    number: "01",
    title: "Account access",
    description:
      "Email and password registration and sign-in, with Google and Microsoft OAuth flows prepared for provider configuration.",
  },
  {
    number: "02",
    title: "Persistent conversations",
    description:
      "Create, revisit, and delete conversations, with messages stored through the backend and database.",
  },
  {
    number: "03",
    title: "Streaming responses",
    description:
      "Assistant output is delivered progressively through Server-Sent Events instead of waiting for one complete response.",
  },
  {
    number: "04",
    title: "Provider abstraction",
    description:
      "A backend provider interface separates application logic from individual AI vendors and includes a mock adapter for safe demonstrations.",
  },
  {
    number: "05",
    title: "Backend safeguards",
    description:
      "The API is responsible for validation, authentication, user data ownership, usage limits, and provider error handling.",
  },
  {
    number: "06",
    title: "Automated quality checks",
    description:
      "GitHub Actions checks the backend and frontend. The frontend pipeline runs linting, TypeScript validation, and a production build.",
  },
];

const architecture = [
  {
    layer: "01",
    name: "Web interface",
    detail: "Next.js, React, and TypeScript",
  },
  {
    layer: "02",
    name: "API proxy",
    detail: "Same-origin requests from the browser to the backend",
  },
  {
    layer: "03",
    name: "FastAPI application",
    detail: "Routes, authentication, validation, and application services",
  },
  {
    layer: "04",
    name: "AI integration",
    detail: "Provider interface and vendor-specific adapters",
  },
  {
    layer: "05",
    name: "Data layer",
    detail: "Repositories, SQLAlchemy, migrations, and PostgreSQL",
  },
];

export default function AboutPage() {
  return (
    <main className="portfolio-page">
      <nav className="portfolio-nav" aria-label="Main navigation">
        <Link className="portfolio-brand" href="/">
          <span className="portfolio-brand-mark">S</span>
          <span>Solomon Chat</span>
        </Link>
        <div className="portfolio-nav-actions">
          <a className="portfolio-nav-link" href="https://github.com/solomonamdebirhan2-coder" target="_blank" rel="noreferrer">
            GitHub profile
          </a>
          <Link className="portfolio-nav-cta" href="/">
            Open the app <span aria-hidden="true">-&gt;</span>
          </Link>
        </div>
      </nav>

      <section className="portfolio-hero">
        <div className="portfolio-hero-copy">
          <p className="portfolio-kicker"><span /> FULL-STACK AI APPLICATION</p>
          <h1>Building a more useful way to <em>think, learn, and create.</em></h1>
          <p className="portfolio-lead">
            Solomon Chat is a web-first AI chat application and an ongoing software
            engineering portfolio project. It brings a responsive chat experience
            together with a layered Python backend, persistent data, and an
            interchangeable AI provider design.
          </p>
          <div className="portfolio-actions">
            <Link className="portfolio-primary-button" href="/">Try Solomon Chat <span aria-hidden="true">-&gt;</span></Link>
            <a className="portfolio-secondary-button" href="https://github.com/solomonamdebirhan2-coder/back-end-ai" target="_blank" rel="noreferrer">Explore source code</a>
          </div>
          <p className="portfolio-status-note">
            Portfolio MVP · Deployed application · Active development
          </p>
        </div>
        <div className="portfolio-product-card" aria-label="Illustration of the Solomon Chat interface">
          <div className="portfolio-window-bar">
            <span /><span /><span />
            <small>solomon-chat</small>
          </div>
          <div className="portfolio-window-body">
            <aside className="portfolio-mini-sidebar">
              <div className="portfolio-mini-logo">S</div>
              <div className="portfolio-mini-line active" />
              <div className="portfolio-mini-line" />
              <div className="portfolio-mini-line short" />
              <div className="portfolio-mini-bottom">SA</div>
            </aside>
            <div className="portfolio-mini-chat">
              <div className="portfolio-mini-top">Solomon AI <span>BACKEND CONNECTED</span></div>
              <div className="portfolio-mini-welcome">
                <div className="portfolio-mini-orb">S</div>
                <strong>What can I help you build?</strong>
                <small>Think, learn, and build with Solomon Chat.</small>
              </div>
              <div className="portfolio-mini-prompts">
                <span>Learn something</span><span>Write code</span>
              </div>
              <div className="portfolio-mini-composer">Message Solomon Chat... <b>↑</b></div>
            </div>
          </div>
        </div>
      </section>

      <section className="portfolio-metrics" aria-label="Project overview">
        <div><strong>Full-stack</strong><span>Web application</span></div>
        <div><strong>6 layers</strong><span>Backend architecture</span></div>
        <div><strong>Multi-provider</strong><span>AI integration design</span></div>
        <div><strong>CI/CD</strong><span>Automated checks</span></div>
      </section>

      <section className="portfolio-section">
        <div className="portfolio-section-heading">
          <p className="portfolio-kicker">01 / THE PRODUCT</p>
          <h2>More than a chat screen.</h2>
          <p>
            The goal is to build a maintainable AI application, not simply connect
            a text box to a model API. The project emphasizes clear boundaries,
            persistent user data, and reliable delivery.
          </p>
        </div>
        <div className="portfolio-feature-grid">
          {capabilities.map((item) => (
            <article className="portfolio-feature-card" key={item.number}>
              <span>{item.number}</span>
              <h3>{item.title}</h3>
              <p>{item.description}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="portfolio-architecture-section">
        <div className="portfolio-section-heading">
          <p className="portfolio-kicker">02 / SYSTEM DESIGN</p>
          <h2>Designed in clear layers.</h2>
          <p>
            The frontend stays focused on the user experience. The backend owns
            business rules, AI provider calls, and persistence.
          </p>
        </div>
        <div className="portfolio-architecture">
          {architecture.map((item, index) => (
            <div className="portfolio-architecture-row" key={item.layer}>
              <span className="portfolio-architecture-number">{item.layer}</span>
              <strong>{item.name}</strong>
              <p>{item.detail}</p>
              {index < architecture.length - 1 && <span className="portfolio-architecture-arrow" aria-hidden="true">↓</span>}
            </div>
          ))}
        </div>
        <div className="portfolio-provider-note">
          <span className="portfolio-provider-icon">AI</span>
          <div>
            <strong>Pluggable AI providers</strong>
            <p>Mock · Google Gemini · Anthropic · OpenAI</p>
          </div>
          <span className="portfolio-provider-tag">Backend only</span>
        </div>
      </section>

      <section className="portfolio-section">
        <div className="portfolio-section-heading">
          <p className="portfolio-kicker">03 / TECHNOLOGY</p>
          <h2>Tools behind the product.</h2>
          <p>
            A Python backend and a TypeScript web client, connected through a
            documented API and deployed as separate services.
          </p>
        </div>
        <div className="portfolio-tech-list">
          {technologies.map((technology) => <span key={technology}>{technology}</span>)}
        </div>
      </section>

      <section className="portfolio-section portfolio-links-section">
        <div className="portfolio-section-heading">
          <p className="portfolio-kicker">04 / EXPLORE THE WORK</p>
          <h2>Look under the hood.</h2>
          <p>
            The repositories include the source code, setup instructions, CI
            workflows, and engineering documentation.
          </p>
        </div>
        <div className="portfolio-repo-grid">
          <a href="https://github.com/solomonamdebirhan2-coder/solomon-chat-frontend" target="_blank" rel="noreferrer" className="portfolio-repo-card">
            <span className="portfolio-repo-label">WEB CLIENT</span>
            <strong>solomon-chat-frontend <span>↗</span></strong>
            <p>Next.js, React, TypeScript, responsive chat interface, and API proxy.</p>
            <small>View frontend repository</small>
          </a>
          <a href="https://github.com/solomonamdebirhan2-coder/back-end-ai" target="_blank" rel="noreferrer" className="portfolio-repo-card">
            <span className="portfolio-repo-label">API & SERVICES</span>
            <strong>back-end-ai <span>↗</span></strong>
            <p>FastAPI, authentication, PostgreSQL, streaming, and AI provider adapters.</p>
            <small>View backend repository</small>
          </a>
          <a href="https://github.com/solomonamdebirhan2-coder/back-end-ai/blob/feature/practice/docs/PORTFOLIO_CASE_STUDY.md" target="_blank" rel="noreferrer" className="portfolio-repo-card">
            <span className="portfolio-repo-label">ENGINEERING NOTES</span>
            <strong>Portfolio case study <span>↗</span></strong>
            <p>Architecture decisions, verification evidence, current limitations, and future direction.</p>
            <small>Read the case study</small>
          </a>
        </div>
      </section>

      <section className="portfolio-honesty">
        <div>
          <p className="portfolio-kicker">05 / CURRENT STATUS</p>
          <h2>Built openly. Improved continuously.</h2>
          <p>
            This is a deployed portfolio MVP, not a claim that every planned
            capability is production-ready. Real AI answers depend on the active
            provider credentials and available quota. The mock provider is a
            demonstration fallback, not a language model. Google and Microsoft
            sign-in still require production OAuth credentials and callback
            configuration. Voice, image understanding, and organization
            workspaces are future work.
          </p>
        </div>
        <div className="portfolio-status-list">
          <span><i className="status-dot available" /> Application and API deployed</span>
          <span><i className="status-dot available" /> Frontend and backend CI checks</span>
          <span><i className="status-dot configured" /> AI provider availability depends on quota</span>
          <span><i className="status-dot pending" /> Production social sign-in configuration</span>
          <span><i className="status-dot planned" /> Organization assistant capabilities</span>
        </div>
      </section>

      <section className="portfolio-developer">
        <div className="portfolio-developer-avatar">S</div>
        <div>
          <p className="portfolio-kicker">THE DEVELOPER</p>
          <h2>Solomon Amdebirhan</h2>
          <p>
            Artificial Intelligence Technology student focused on building
            practical software and developing skills in Python, backend
            engineering, databases, and applied AI.
          </p>
          <a href="https://github.com/solomonamdebirhan2-coder" target="_blank" rel="noreferrer">Visit GitHub profile <span aria-hidden="true">-&gt;</span></a>
        </div>
      </section>

      <footer className="portfolio-footer">
        <Link className="portfolio-brand" href="/"><span className="portfolio-brand-mark">S</span><span>Solomon Chat</span></Link>
        <span>Built as a learning and engineering portfolio project.</span>
        <Link href="/">Open the application</Link>
      </footer>
    </main>
  );
}
