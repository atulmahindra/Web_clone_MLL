"use client";

import { useEffect } from "react";

// Tells the page-load cover (components/Preloader.jsx) that the page's scripts are running. Effects run
// after React has finished starting the whole page, by which point every component's styles are in.
export default function PreloaderReady() {
  useEffect(() => {
    if (typeof window.__preloaderReady === "function") window.__preloaderReady();
  }, []);
  return null;
}
