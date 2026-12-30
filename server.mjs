import express from "express";
import { createElement } from "react";
import { renderToString, renderToPipeableStream } from "react-dom/server";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const isDev = process.argv.includes("--dev");
const app = express();
let App;
let viteServer;
let clientScript = "/src/client.jsx";
let stylesheetHrefs = ["/src/styles.css"];
let stylesheetLinks = '<link rel="stylesheet" href="/src/styles.css">';
let staticCache = "";
let generatedAt = 0;
const REVALIDATE_MS = 60_000;

if (isDev) {
  const { createServer: createViteServer } = await import("vite");

  viteServer = await createViteServer({
    server: { middlewareMode: true },
    appType: "custom",
  });

  app.use(viteServer.middlewares);

  const module = await viteServer.ssrLoadModule("/src/entry-server.jsx");
  App = module.App;
} else {
  const module = await import("./dist/server/entry-server.js");
  App = module.App;
  const manifest = JSON.parse(
    await readFile(
      path.join(__dirname, "dist/client/.vite/manifest.json"),
      "utf8",
    ),
  );
  clientScript = "/" + manifest["index.html"].file;
  stylesheetHrefs = manifest["index.html"].css || [];
  stylesheetLinks = stylesheetHrefs
    .map((file) => `<link rel="stylesheet" href="/${file}">`)
    .join("");
}

function documentFor(appHTML, strategy) {
  return `<!doctype html><html lang="en"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="theme-color" content="#101827"><title>React Rendering Lab</title>${stylesheetLinks}</head><body><div id="root">${appHTML}</div><script type="module" src="${clientScript}"></script></body></html>`;
}

async function sendHtml(req, res, html) {
  // In middleware mode Vite does not automatically transform HTML served by
  // this custom Express server. transformIndexHtml injects the React Refresh
  // preamble (and Vite client) needed by @vitejs/plugin-react in development.
  if (isDev) html = await viteServer.transformIndexHtml(req.originalUrl, html);
  res.status(200).type("html").send(html);
}

app.get("/csr", async (req, res, next) => {
  try {
    if (isDev) {
      const html = await readFile(path.join(__dirname, "index.html"), "utf8");
      return await sendHtml(req, res, html);
    }
    res.sendFile(path.join(__dirname, "dist/client/index.html"));
  } catch (error) {
    next(error);
  }
});

app.get("/ssr", async (req, res, next) => {
  try {
    const appHTML = renderToString(createElement(App, { strategy: "SSR" }));
    await sendHtml(req, res, documentFor(appHTML, "SSR"));
  } catch (error) {
    next(error);
  }
});

app.get("/ssg", async (req, res, next) => {
  try {
    if (isDev) {
      const appHTML = renderToString(createElement(App, { strategy: "SSG" }));
      return await sendHtml(req, res, documentFor(appHTML, "SSG"));
    }
    res.sendFile(path.join(__dirname, "dist/client/ssg/index.html"));
  } catch (error) {
    next(error);
  }
});

app.get("/isr", async (req, res, next) => {
  try {
    if (!staticCache || Date.now() - generatedAt > REVALIDATE_MS) {
      const appHTML = renderToString(createElement(App, { strategy: "ISR" }));
      staticCache = documentFor(appHTML, "ISR");
      generatedAt = Date.now();
    }
    res.set(
      "X-Cache-Age-Seconds",
      String(Math.floor((Date.now() - generatedAt) / 1000)),
    );
    await sendHtml(req, res, staticCache);
  } catch (error) {
    next(error);
  }
});

app.get("/streaming", (req, res) => {
  let didError = false;
  const { pipe, abort } = renderToPipeableStream(
    createElement(
      "html",
      { lang: "en" },
      createElement(
        "head",
        null,
        createElement("meta", { charSet: "UTF-8" }),
        createElement("meta", {
          name: "viewport",
          content: "width=device-width, initial-scale=1",
        }),
        createElement("title", null, "React Rendering Lab"),
        ...stylesheetHrefs.map((file) =>
          createElement("link", {
            key: file,
            rel: "stylesheet",
            href: isDev ? file : "/" + file,
          }),
        ),
        ...(isDev
          ? [
              createElement("script", {
                key: "vite-react-refresh",
                type: "module",
                dangerouslySetInnerHTML: {
                  __html: `import RefreshRuntime from '/@react-refresh';
RefreshRuntime.injectIntoGlobalHook(window);
window.$RefreshReg$ = () => {};
window.$RefreshSig$ = () => (type) => type;
window.__vite_plugin_react_preamble_installed__ = true;`,
                },
              }),
              createElement("script", {
                key: "vite-client",
                type: "module",
                src: "/@vite/client",
              }),
            ]
          : []),
      ),
      createElement(
        "body",
        null,
        createElement(
          "div",
          { id: "root" },
          createElement(App, { strategy: "Streaming" }),
        ),
        createElement("script", { type: "module", src: clientScript }),
      ),
    ),
    {
      onShellReady() {
        res.statusCode = didError ? 500 : 200;
        res.setHeader("Content-Type", "text/html; charset=utf-8");
        pipe(res);
      },
      onShellError(error) {
        console.error(error);
        res.statusCode = 500;
        res.end("Server rendering error");
      },
      onError(error) {
        didError = true;
        console.error(error);
      },
    },
  );
  res.on("close", abort);
});

app.get("/", (req, res) => res.redirect("/csr"));

// Serve static assets and files
if (!isDev) {
  app.use(express.static(path.join(__dirname, "dist/client")));
}

app.get("*", (req, res) =>
  res
    .status(404)
    .type("text")
    .send("Page not found. Try /csr, /ssr, /ssg, /isr, or /streaming."),
);

const port = Number(process.env.PORT || 3000);
app.listen(port, "0.0.0.0", () =>
  console.log(`React Rendering Lab is running on http://localhost:${port}`),
);
