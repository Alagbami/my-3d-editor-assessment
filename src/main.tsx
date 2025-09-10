// src/index.tsx
import React from "react";
import { createRoot } from "react-dom/client";
import App from "./App";
import "./index.css";

const rootEl = document.getElementById("root");
if (!rootEl) {
  throw new Error("#root element not found. Make sure your index.html has <div id='root'></div>");
}
createRoot(rootEl).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
