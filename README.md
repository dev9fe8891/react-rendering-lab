# React Rendering Lab

> **AI-written educational project.** This repository was created with the assistance of AI to demonstrate React rendering strategies. Review and adapt the code before using it in production.

A deliberately small React application that demonstrates five ways a React page can be delivered to the browser. Every route uses the same interactive `App` component.

This project is based on the article [React Rendering Strategies](https://github.com/dev9fe8891/programming-notes/blob/main/react-rendering-strategies.md).

## Live demo

Available at: **https://react-rendering-lab.5goosh.ir**

## Rendering strategies

| Route        | Strategy                        | Where HTML is generated                    | Main React API                           |
| ------------ | ------------------------------- | ------------------------------------------ | ---------------------------------------- |
| `/csr`       | Client-Side Rendering           | In the browser                             | `createRoot`                             |
| `/ssr`       | Server-Side Rendering           | On the server, per request                 | `renderToString` + `hydrateRoot`         |
| `/ssg`       | Static Site Generation          | During the build                           | `renderToString` + `hydrateRoot`         |
| `/isr`       | Incremental Static Regeneration | On the server, then cached and regenerated | No dedicated React API                   |
| `/streaming` | Streaming SSR                   | On the server, progressively               | `renderToPipeableStream` + `hydrateRoot` |

## Requirements

- Node.js 20 or newer
- npm

## Run locally

```bash
npm install
npm run dev
```

Open `http://localhost:3000`. The development server supports all five routes.

For a production-like build:

```bash
npm run build
npm start
```

Then open `http://localhost:3000`.

## Project structure

```text
react-rendering-lab/
├── index.html
├── server.mjs
├── vite.config.js
├── src/
│   ├── App.jsx
│   ├── client.jsx
│   ├── entry-server.jsx
│   └── styles.css
├── scripts/
│   └── generate-static.mjs
├── package.json
└── README.md
```

## What to inspect

- `src/App.jsx` is the shared interactive component and contains the short code examples shown in the UI.
- `src/client.jsx` chooses `createRoot` for CSR and `hydrateRoot` for server-rendered routes.
- `server.mjs` implements request-time SSR, a minimal time-based ISR cache, and Streaming SSR.
- `scripts/generate-static.mjs` writes the SSG HTML file during the production build.

## Important learning notes

- `createRoot()` renders a React tree into a client-side root.
- `hydrateRoot()` attaches React to existing server-generated HTML. The first client render must match the server HTML.
- `renderToString()` returns a complete HTML string; it does not stream.
- `renderToStaticMarkup()` is for static, non-hydratable HTML. It is not used for the interactive demos here.
- `renderToPipeableStream()` streams HTML from a Node.js server. Streaming is particularly useful with `Suspense` and asynchronous parts of a page.
- ISR is an application or framework caching strategy, not a dedicated React API.

The ISR example is intentionally minimal: it uses an in-memory cache with a 60-second revalidation interval. The cache is lost when the process restarts and is not shared between multiple server processes. A production implementation should define stale-while-revalidate behavior, handle concurrent regeneration, and use an appropriate shared cache when needed.
