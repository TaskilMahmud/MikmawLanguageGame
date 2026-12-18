/**
 * APPLICATION ENTRY POINT
 *
 * React mounts the app in index.html's #root element. HashRouter supports
 * client-side navigation on static hosting without needing a server-side
 * route rewrite. Global and component styles load once for all pages.
 */

// ============================================================================
// 1. React, routing and application imports
// ============================================================================
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { HashRouter } from "react-router-dom";

import App from "./App.jsx";

// ============================================================================
// 2. Shared styles
// ============================================================================
// Global CSS and shared button styles.
// Page-specific styles are imported in pages.
import "./styles/global.css";
import "./styles/components.css";

// ============================================================================
// 3. Mount the React application
// StrictMode enables extra development checks; HashRouter manages routes after #.
// ============================================================================
createRoot(document.getElementById("root")).render(
  <StrictMode>
    <HashRouter>
      <App />
    </HashRouter>
  </StrictMode>
);
