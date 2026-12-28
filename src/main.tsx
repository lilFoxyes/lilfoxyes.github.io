import "@fontsource-variable/archivo/wdth.css";
import "./styles.css";
import { StrictMode } from "react";
import { createRoot, hydrateRoot } from "react-dom/client";
import { BrowserRouter } from "react-router";
import { App } from "./App";
import { PATHS } from "./site";

const root = document.getElementById("root")!;
const app = (
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>
);

// The published pages already contain their HTML; in development the root is empty. The page for a missing address is one
// file in English for the whole site, so it is drawn again here, in the language of the address.
const written = root.firstElementChild && PATHS.includes(location.pathname.replace(/\/?$/, "/"));
if (written) hydrateRoot(root, app);
else createRoot(root).render(app);
