import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./App";
import { AuthProvider } from "./context/AuthContext";
import { WebsiteSettingsProvider } from "./context/WebsiteSettingsContext";
import { Toaster } from "react-hot-toast";
import "./index.css";

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
      <BrowserRouter>
          <AuthProvider>
            <WebsiteSettingsProvider>
              <App />
              <Toaster position="top-right" toastOptions={{ style: { background: "#18181b", color: "#fff", border: "1px solid #3f3f46" } }} />
            </WebsiteSettingsProvider>
          </AuthProvider>
      </BrowserRouter>
  </React.StrictMode>
);