import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { MotionConfig } from "framer-motion";

import "@fontsource-variable/inter";
import "@fontsource-variable/space-grotesk";

import App from "./App";
import { WorkspaceProvider } from "./hooks/useWorkspace";

import "./styles/global.css";

const root = document.getElementById("root");

if (!root) {
  throw new Error("Application root was not found.");
}

createRoot(root).render(
  <StrictMode>
    <BrowserRouter>
      <MotionConfig reducedMotion="user">
        <WorkspaceProvider>
          <App />
        </WorkspaceProvider>
      </MotionConfig>
    </BrowserRouter>
  </StrictMode>
);