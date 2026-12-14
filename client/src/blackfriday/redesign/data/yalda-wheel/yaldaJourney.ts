import type { Language } from "./catalog";
import { directMarkets } from "./directStores";

export const YALDA_JOURNEY_EVENT = "rayhana:yalda:journey";
export const YALDA_JOURNEY_COLLECTOR_AVAILABLE = false as const;
export const yaldaJourneySteps = [
  "page_view",
  "fortune_open",
  "wheel_open",
  "wheel_start",
  "wheel_complete",
  "products_open",
  "store_open",
  "share_start",
  "story_card_ready",
] as const;
export type YaldaJourneyStep = (typeof yaldaJourneySteps)[number];
export type YaldaJourneyChannel = "whatsapp" | "telegram" | "copy" | "native";
export type YaldaJourneyDetail = {
  version: 1;
  campaign: "yalda";
  mode: "preview";
  step: YaldaJourneyStep;
  language: Language;
  channel?: YaldaJourneyChannel;
};

/** Match configured destinations locally; never include the URL in an event. */
export function isYaldaStoreLink(href: string): boolean {
  try {
    const url = new URL(href);
    if (!["https:", "http:"].includes(url.protocol)) return false;
    return directMarkets.some(
      ({ domain }) =>
        url.hostname === domain || url.hostname.endsWith(`.${domain}`)
    );
  } catch {
    return false;
  }
}

/**
 * Local DOM integration hook only; NOT an analytics collector or a sales report.
 * No email, code, identity, URL, IP, storage or network is accessed.
 * Preview events must never be included in production participation/conversion totals.
 */
export function emitYaldaJourney(
  step: YaldaJourneyStep,
  language: Language,
  channel?: YaldaJourneyChannel
): boolean {
  if (
    !yaldaJourneySteps.includes(step) ||
    !["fa", "en", "ps"].includes(language)
  )
    return false;
  if (
    channel !== undefined &&
    !["whatsapp", "telegram", "copy", "native"].includes(channel)
  )
    return false;
  if (
    typeof window === "undefined" ||
    typeof window.dispatchEvent !== "function" ||
    typeof CustomEvent !== "function"
  )
    return false;
  try {
    // Explicit team-test URLs suppress all instrumentation; no query data is emitted.
    if (
      new URLSearchParams(window.location?.search || "").get("rayhana_test") ===
      "1"
    )
      return false;
    const detail: YaldaJourneyDetail = {
      version: 1,
      campaign: "yalda",
      mode: "preview",
      step,
      language,
      ...(channel ? { channel } : {}),
    };
    window.dispatchEvent(
      new CustomEvent<YaldaJourneyDetail>(YALDA_JOURNEY_EVENT, { detail })
    );
    return true;
  } catch {
    // Instrumentation cannot interrupt a fortune, spin, share or purchase navigation.
    return false;
  }
}
