export const GA_MEASUREMENT_ID = "G-3VSGW1MQ3P";

type AnalyticsParameter = string | number | boolean | undefined;
type AnalyticsParameters = Record<string, AnalyticsParameter>;

declare global {
  interface Window {
    dataLayer: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

let lastPagePath = "";
const sentEventKeys = new Set<string>();

function normalizePagePath(pathname: string) {
  return pathname
    .replace(/^\/tracking\/[^/]+$/, "/tracking/:orderId")
    .replace(/^\/cleaner\/pesanan\/[^/]+$/, "/cleaner/pesanan/:orderId")
    .replace(/^\/cleaner\/menuju-lokasi\/[^/]+$/, "/cleaner/menuju-lokasi/:orderId")
    .replace(/^\/cleaner\/chat\/[^/]+$/, "/cleaner/chat/:orderId")
    .replace(/^\/admin\/pesanan\/[^/]+$/, "/admin/pesanan/:orderId");
}

export function trackPageView(pathname: string) {
  const pagePath = normalizePagePath(pathname);
  if (!window.gtag || pagePath === lastPagePath) return;
  lastPagePath = pagePath;
  window.gtag("event", "page_view", {
    page_path: pagePath,
    page_location: `${window.location.origin}${pagePath}`,
    page_title: document.title,
  });
}

export function trackEvent(name: string, parameters: AnalyticsParameters = {}) {
  if (!window.gtag) return;
  const safeParameters = Object.fromEntries(
    Object.entries(parameters).filter(([, value]) => value !== undefined),
  );
  window.gtag("event", name, safeParameters);
}

export function trackEventOnce(key: string, name: string, parameters: AnalyticsParameters = {}) {
  if (sentEventKeys.has(key)) return;
  sentEventKeys.add(key);
  trackEvent(name, parameters);
}
