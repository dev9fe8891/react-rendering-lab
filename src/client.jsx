import React from "react";
import { createRoot, hydrateRoot } from "react-dom/client";
import App from "./App.jsx";

const rootElement = document.getElementById("root");
const route = window.location.pathname.split("/").filter(Boolean)[0] || "csr";
const strategy = route === "streaming" ? "Streaming" : route.toUpperCase();

if (route === "csr" || !rootElement.hasChildNodes()) {
  createRoot(rootElement).render(<App strategy={strategy} />);
} else {
  hydrateRoot(rootElement, <App strategy={strategy} />);
}
