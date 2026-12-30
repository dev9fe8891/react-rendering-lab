import { useState } from "react";

const strategies = [
  {
    id: "csr",
    label: "CSR",
    name: "Client-Side Rendering",
    summary: "The browser downloads JavaScript and builds the UI at runtime.",
    api: "createRoot",
    flow: "HTML shell → JavaScript → createRoot() → UI",
  },
  {
    id: "ssr",
    label: "SSR",
    name: "Server-Side Rendering",
    summary:
      "The server creates HTML for each request. The browser hydrates it.",
    api: "renderToString + hydrateRoot",
    flow: "Request → renderToString() → HTML response → hydrateRoot()",
  },
  {
    id: "ssg",
    label: "SSG",
    name: "Static Site Generation",
    summary: "HTML is generated during the build and served as a static file.",
    api: "renderToString + hydrateRoot",
    flow: "Build → HTML file → serve → hydrateRoot()",
  },
  {
    id: "isr",
    label: "ISR",
    name: "Incremental Static Regeneration",
    summary:
      "A cached HTML result is served and regenerated after its revalidation period.",
    api: "No dedicated React API",
    flow: "Cached HTML → serve → revalidate → regenerate → update cache",
  },
  {
    id: "streaming",
    label: "Streaming",
    name: "Streaming SSR",
    summary:
      "The server sends HTML progressively instead of waiting for one complete string.",
    api: "renderToPipeableStream + hydrateRoot",
    flow: "Request → renderToPipeableStream() → HTML stream → hydrateRoot()",
  },
];

const snippets = {
  csr: `import { createRoot } from "react-dom/client";\nimport App from "./App";\n\ncreateRoot(document.getElementById("root")).render(<App />);`,
  ssr: `// Server\nconst appHTML = renderToString(<App />);\nres.send(htmlDocument(appHTML));\n\n// Browser\nhydrateRoot(document.getElementById("root"), <App />);`,
  ssg: `// Build step\nconst appHTML = renderToString(<App />);\nwriteFileSync("dist/index.html", htmlDocument(appHTML));\n\n// Browser (if interactive)\nhydrateRoot(document.getElementById("root"), <App />);`,
  isr: `if (cacheIsMissingOrExpired()) {\n  cachedHTML = renderToString(<App />);\n  updateCache(cachedHTML);\n}\nres.send(cachedHTML);`,
  streaming: `const { pipe } = renderToPipeableStream(<Document />, {\n  onShellReady() {\n    res.setHeader("Content-Type", "text/html");\n    pipe(res);\n  }\n});`,
};

export default function App({ strategy = "CSR" }) {
  const [count, setCount] = useState(0);
  const activeId =
    strategy.toLowerCase() === "streaming"
      ? "streaming"
      : strategy.toLowerCase();
  const active =
    strategies.find((item) => item.id === activeId) ?? strategies[0];

  return (
    <div className="site-shell">
      <header className="topbar">
        <a className="brand" href="/csr">
          <span className="brand-mark">R</span> React Rendering Lab
        </a>
        <span className="topbar-note">A small, hands-on learning project</span>
      </header>

      <main>
        <section className="hero">
          <p className="eyebrow">ONE COMPONENT · FIVE DELIVERY MODELS</p>
          <h1>
            How does React
            <br />
            <span>get to the browser?</span>
          </h1>
          <p className="hero-copy">
            Explore five rendering strategies using the same interactive
            component. Switch between the examples and see what changes — and
            what stays the same.
          </p>
        </section>

        <nav className="strategy-nav" aria-label="Rendering strategies">
          {strategies.map((item) => (
            <a
              key={item.id}
              className={
                item.id === active.id ? "strategy-link active" : "strategy-link"
              }
              href={`/${item.id}`}
            >
              <span>{item.label}</span>
              <small>{item.name}</small>
            </a>
          ))}
        </nav>

        <section className="demo-grid">
          <article className="panel demo-panel">
            <div className="panel-heading">
              <div>
                <p className="eyebrow">LIVE DEMO</p>
                <h2>{active.name}</h2>
              </div>
              <span className="status-dot">Rendered with {active.label}</span>
            </div>
            <p className="panel-copy">{active.summary}</p>
            <div className="interactive-card">
              <div className="mini-label">THE SHARED REACT COMPONENT</div>
              <h3>Hello, React</h3>
              <p>This button is powered by React state.</p>
              <button
                className="demo-button"
                onClick={() => setCount((value) => value + 1)}
              >
                Click me
              </button>
              <p className="counter" aria-live="polite">
                Button clicked <strong>{count}</strong>{" "}
                {count === 1 ? "time" : "times"}.
              </p>
            </div>
            <div className="flow-box">
              <span className="mini-label">RENDERING FLOW</span>
              <p>{active.flow}</p>
            </div>
          </article>

          <aside className="panel details-panel">
            <p className="eyebrow">REACT API</p>
            <h2>{active.api}</h2>
            <p className="panel-copy">
              React provides the rendering primitives. Your server, build
              process, and cache decide when and where they run.
            </p>
            <div className="code-heading">
              <span>Minimal example</span>
              <span className="language-tag">JSX</span>
            </div>
            <pre>
              <code>{snippets[active.id]}</code>
            </pre>
            <a
              className="text-link"
              href="https://react.dev/reference/react-dom/client"
              target="_blank"
              rel="noreferrer"
            >
              Explore the React documentation ↗
            </a>
          </aside>
        </section>

        <section className="note">
          <strong>Remember:</strong> ISR is a caching and regeneration pattern,
          not a dedicated React API. Also, <code>renderToStaticMarkup()</code>{" "}
          creates non-hydratable HTML; use it when the page does not need React
          to become interactive.
        </section>
      </main>

      <footer>
        <span>React Rendering Lab</span>
        <span>Educational demo · AI-written</span>
      </footer>
    </div>
  );
}
