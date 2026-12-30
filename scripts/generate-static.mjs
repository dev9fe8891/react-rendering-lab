import { createElement } from "react";
import { renderToString } from "react-dom/server";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { App } from "../dist/server/entry-server.js";

const manifest = JSON.parse(
  await readFile("dist/client/.vite/manifest.json", "utf8"),
);
const clientScript = "/" + manifest["index.html"].file;
const stylesheetLinks = (manifest["index.html"].css || [])
  .map((file) => `<link rel="stylesheet" href="/${file}">`)
  .join("");
const appHTML = renderToString(createElement(App, { strategy: "SSG" }));
const html = `<!doctype html><html lang="en"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>React Rendering Lab</title>${stylesheetLinks}</head><body><div id="root">${appHTML}</div><script type="module" src="${clientScript}"></script></body></html>`;
await mkdir("dist/client/ssg", { recursive: true });
await writeFile(path.join("dist/client/ssg", "index.html"), html);
console.log("Generated dist/client/ssg/index.html");
