declare global {
  interface Window {
    ym?: (id: number, method: string, ...args: unknown[]) => void;
    gtag?: (...args: unknown[]) => void;
    dataLayer?: unknown[];
  }
}

const YM_ID = import.meta.env.VITE_YM_ID ? Number(import.meta.env.VITE_YM_ID) : null;
const GA_ID = import.meta.env.VITE_GA_ID || null;

function initYM() {
  if (!YM_ID) return;

  const stub = function (...args: unknown[]) {
    ((stub as unknown as { a: unknown[][] }).a = (stub as unknown as { a: unknown[][] }).a || []).push(args);
  };
  (stub as unknown as { l: number }).l = Date.now();
  window.ym = stub as typeof window.ym;

  const script = document.createElement("script");
  script.async = true;
  script.src = "https://mc.yandex.ru/metrika/tag.js";
  document.head.appendChild(script);

  window.ym!(YM_ID, "init", {
    clickmap: true,
    trackLinks: true,
    accurateTrackBounce: true,
    webvisor: false,
  });
}

function initGA() {
  if (!GA_ID) return;

  const script = document.createElement("script");
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${GA_ID}`;
  document.head.appendChild(script);

  window.dataLayer = window.dataLayer || [];
  window.gtag = function (...args: unknown[]) {
    window.dataLayer!.push(args);
  };
  window.gtag("js", new Date());
  window.gtag("config", GA_ID, { send_page_view: false });
}

export function initAnalytics() {
  initYM();
  initGA();
}

export function trackPageView(url: string) {
  if (YM_ID && window.ym) {
    window.ym(YM_ID, "hit", url);
  }
  if (GA_ID && window.gtag) {
    window.gtag("config", GA_ID, { page_path: url });
  }
}

export function trackEvent(eventName: string, params?: Record<string, unknown>) {
  if (YM_ID && window.ym) {
    window.ym(YM_ID, "reachGoal", eventName, params);
  }
  if (GA_ID && window.gtag) {
    window.gtag("event", eventName, params ?? {});
  }
}
