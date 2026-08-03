import { useContext } from "react";
import { WebsiteSettingsContext } from "../context/WebsiteSettingsContext";

export function useWebsiteSettings() {
  const context = useContext(WebsiteSettingsContext);
  if (!context) throw new Error("useWebsiteSettings must be used within WebsiteSettingsProvider");
  return context;
}
