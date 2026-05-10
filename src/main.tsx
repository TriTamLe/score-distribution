import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { ConvexAppProvider } from "./app/providers/ConvexAppProvider";
import { hasConvexUrl } from "./app/providers/convexConfig";
import { MissingConvexConfig } from "./app/providers/MissingConvexConfig";
import "antd/dist/reset.css";
import "./index.css";
import App from "./App";

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ConvexAppProvider>{hasConvexUrl() ? <App /> : <MissingConvexConfig />}</ConvexAppProvider>
  </StrictMode>,
);
