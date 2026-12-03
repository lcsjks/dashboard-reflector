import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { App } from "./App";
import { NarrowScreenNotice } from "./NarrowScreenNotice";
import { LegalInfo } from "./legal/LegalInfo";
import "./styles/global.css";

const container = document.getElementById("root");
if (!container) throw new Error("Missing #root");

createRoot(container).render(
  <StrictMode>
    <App />
    {/*
     * The narrow-screen stop, rendered beside the run rather than inside it.
     * It is not a stage, has no place in the session state machine, and must
     * never become something `App`'s switch has an opinion about. Its gate is
     * entirely `narrow-screen.css`.
     */}
    <NarrowScreenNotice />
    {/* The Impressum and privacy policy. Also outside the run; its open state
        is the `<dialog>`'s own. */}
    <LegalInfo />
  </StrictMode>,
);
