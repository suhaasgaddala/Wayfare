import { createRoot } from "react-dom/client";
import { App } from "./app";
import "./styles/panel.css";

const rootElement = document.getElementById("root");

if (!rootElement) {
  throw new Error("Wayfare side panel root element was not found.");
}

createRoot(rootElement).render(<App />);
