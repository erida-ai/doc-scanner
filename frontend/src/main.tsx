import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import AuthGuard from "./components/AuthGuard";
import { ErrorBoundary } from "./components/ErrorBoundary";
import "./index.css";

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <ErrorBoundary>
      <AuthGuard>
        <App />
      </AuthGuard>
    </ErrorBoundary>
  </React.StrictMode>
);
