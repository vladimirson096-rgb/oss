"use client";

import { useEffect, useState } from "react";

type MainButton = {
  setText(t: string): void;
  show(): void;
  hide(): void;
  onClick(cb: () => void): void;
  offClick(cb: () => void): void;
};

type BackButton = {
  show(): void;
  hide(): void;
  onClick(cb: () => void): void;
  offClick(cb: () => void): void;
};

export type WebApp = {
  initData: string;
  initDataUnsafe?: {
    user?: { first_name?: string; last_name?: string; username?: string; language_code?: string };
    start_param?: string;
  };
  BackButton?: BackButton;
  colorScheme: "light" | "dark";
  ready(): void;
  expand(): void;
  MainButton: MainButton;
  HapticFeedback?: {
    notificationOccurred(t: "success" | "error" | "warning"): void;
    selectionChanged(): void;
  };
};

declare global {
  interface Window {
    Telegram?: { WebApp?: WebApp };
  }
}

/** Waits for telegram-web-app.js. Outside Telegram `webApp` stays null and initData is "". */
export function useTelegram() {
  const [webApp, setWebApp] = useState<WebApp | null>(null);
  useEffect(() => {
    let tries = 0;
    const id = setInterval(() => {
      const wa = window.Telegram?.WebApp;
      if (wa || ++tries > 40) {
        clearInterval(id);
        if (wa) {
          wa.ready();
          wa.expand();
          setWebApp(wa);
        }
      }
    }, 50);
    return () => clearInterval(id);
  }, []);
  return { webApp, initData: webApp?.initData ?? "", inTelegram: Boolean(webApp?.initData) };
}
