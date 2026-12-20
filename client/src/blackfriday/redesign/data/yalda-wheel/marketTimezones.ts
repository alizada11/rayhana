import type { Language } from "./catalog";
import type { YaldaAmazonMarket, YaldaCouponMarketplace } from "@/lib/api";

/** Coupon wall-clock windows use an optional Amazon store timezone or Shopino24 Kabul time. */
export const yaldaMarketTimeZones: Record<YaldaAmazonMarket, string> = {
  US: "America/Los_Angeles",
  CA: "America/Toronto",
  AU: "Australia/Sydney",
  DE: "Europe/Berlin",
  UK: "Europe/London",
  BE: "Europe/Brussels",
  NL: "Europe/Amsterdam",
  IT: "Europe/Rome",
  SE: "Europe/Stockholm",
};

export function isYaldaAmazonMarket(value: unknown): value is YaldaAmazonMarket {
  return (
    value === "US" ||
    value === "CA" ||
    value === "AU" ||
    value === "DE" ||
    value === "UK" ||
    value === "BE" ||
    value === "NL" ||
    value === "IT" ||
    value === "SE"
  );
}

export function formatYaldaMarketDateTime(
  value: string,
  market: YaldaAmazonMarket,
  language: Language,
  inclusiveEnd = false
): string {
  const date = new Date(value);
  if (!Number.isFinite(date.getTime())) return value;
  if (inclusiveEnd) date.setUTCSeconds(date.getUTCSeconds() - 1);
  const locale =
    language === "fa" ? "fa-AF-u-ca-gregory" : language === "ps" ? "ps-AF-u-ca-gregory" : "en-US";
  return new Intl.DateTimeFormat(locale, {
    calendar: "gregory",
    timeZone: yaldaMarketTimeZones[market],
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
    second: "2-digit",
  }).format(date);
}

export function formatYaldaCouponDateTime(
  value: string,
  marketplace: YaldaCouponMarketplace,
  amazonMarket: YaldaAmazonMarket,
  language: Language,
  inclusiveEnd = false
): string {
  if (marketplace === "AMAZON")
    return formatYaldaMarketDateTime(value, amazonMarket, language, inclusiveEnd);
  const date = new Date(value);
  if (!Number.isFinite(date.getTime())) return value;
  if (inclusiveEnd) date.setUTCSeconds(date.getUTCSeconds() - 1);
  const locale =
    language === "fa" ? "fa-AF-u-ca-gregory" : language === "ps" ? "ps-AF-u-ca-gregory" : "en-US";
  return new Intl.DateTimeFormat(locale, {
    calendar: "gregory",
    timeZone: "Asia/Kabul",
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
    second: "2-digit",
  }).format(date);
}

const YALDA_COUPON_VALID_FROM = "2026-12-21T00:00:00";
// Exclusive midnight keeps the offer valid through 11:59:59 PM on Dec 22.
const YALDA_COUPON_VALID_UNTIL_EXCLUSIVE = "2026-12-23T00:00:00";

function fromWallTimeInTimeZone(value: string, timeZone: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2}):(\d{2})$/.exec(value);
  if (!match) throw new Error("Invalid Yalda coupon wall time");
  const [year, month, day, hour, minute, second] = match
    .slice(1)
    .map(Number) as [number, number, number, number, number, number];
  const wallTime = new Date(0);
  wallTime.setUTCFullYear(year, month - 1, day);
  wallTime.setUTCHours(hour, minute, second, 0);
  let instant = wallTime.getTime();
  const formatter = new Intl.DateTimeFormat("en-CA-u-ca-gregory", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23",
  });
  for (let attempt = 0; attempt < 4; attempt++) {
    const parts = Object.fromEntries(
      formatter.formatToParts(new Date(instant)).map(part => [part.type, part.value])
    );
    const actualAsUtc = Date.UTC(
      Number(parts.year),
      Number(parts.month) - 1,
      Number(parts.day),
      Number(parts.hour),
      Number(parts.minute),
      Number(parts.second)
    );
    const difference = wallTime.getTime() - actualAsUtc;
    if (difference === 0) return new Date(instant).toISOString();
    instant += difference;
  }
  throw new Error("Could not resolve Yalda coupon time zone");
}

/** Fixed campaign dates displayed independently of coupon row validity fields. */
export function getFixedYaldaCouponValidityWindow(
  marketplace: YaldaCouponMarketplace,
  amazonMarket: YaldaAmazonMarket,
  language: Language
): { validFrom: string; validUntil: string } {
  const timeZone = marketplace === "SHOPINO24"
    ? "Asia/Kabul"
    : yaldaMarketTimeZones[amazonMarket];
  const validFrom = fromWallTimeInTimeZone(YALDA_COUPON_VALID_FROM, timeZone);
  const validUntil = fromWallTimeInTimeZone(
    YALDA_COUPON_VALID_UNTIL_EXCLUSIVE,
    timeZone
  );
  return {
    validFrom: formatYaldaCouponDateTime(
      validFrom,
      marketplace,
      amazonMarket,
      language
    ),
    validUntil: formatYaldaCouponDateTime(
      validUntil,
      marketplace,
      amazonMarket,
      language,
      true
    ),
  };
}

function getYaldaMarketDateParts(date: Date, market: YaldaAmazonMarket) {
  const parts = new Intl.DateTimeFormat("en-CA-u-ca-gregory", {
    timeZone: yaldaMarketTimeZones[market],
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23",
  }).formatToParts(date);
  const values = Object.fromEntries(parts.map(part => [part.type, part.value]));
  return {
    year: Number(values.year),
    month: Number(values.month),
    day: Number(values.day),
    hour: Number(values.hour),
    minute: Number(values.minute),
    second: Number(values.second),
  };
}

const pad = (value: number) => String(value).padStart(2, "0");

/** Convert an Amazon-market wall time from a datetime-local input to a UTC instant. */
export function fromYaldaMarketDateTimeInput(
  value: string,
  market: YaldaAmazonMarket
): string | null | undefined {
  if (!value) return null;
  const match = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})(?::(\d{2}))?$/.exec(value);
  if (!match) return undefined;
  const [, yearText, monthText, dayText, hourText, minuteText, secondText = "0"] = match;
  const expected = {
    year: Number(yearText),
    month: Number(monthText),
    day: Number(dayText),
    hour: Number(hourText),
    minute: Number(minuteText),
    second: Number(secondText),
  };
  const wallTime = new Date(0);
  wallTime.setUTCFullYear(expected.year, expected.month - 1, expected.day);
  wallTime.setUTCHours(expected.hour, expected.minute, expected.second, 0);
  if (
    wallTime.getUTCFullYear() !== expected.year ||
    wallTime.getUTCMonth() !== expected.month - 1 ||
    wallTime.getUTCDate() !== expected.day ||
    wallTime.getUTCHours() !== expected.hour ||
    wallTime.getUTCMinutes() !== expected.minute ||
    wallTime.getUTCSeconds() !== expected.second
  ) return undefined;

  let instant = wallTime.getTime();
  for (let attempt = 0; attempt < 4; attempt++) {
    const actual = getYaldaMarketDateParts(new Date(instant), market);
    const actualAsUtc = new Date(0);
    actualAsUtc.setUTCFullYear(actual.year, actual.month - 1, actual.day);
    actualAsUtc.setUTCHours(actual.hour, actual.minute, actual.second, 0);
    const difference = wallTime.getTime() - actualAsUtc.getTime();
    if (difference === 0) break;
    instant += difference;
  }

  const result = new Date(instant);
  const roundTrip = getYaldaMarketDateParts(result, market);
  if (
    roundTrip.year !== expected.year ||
    roundTrip.month !== expected.month ||
    roundTrip.day !== expected.day ||
    roundTrip.hour !== expected.hour ||
    roundTrip.minute !== expected.minute ||
    roundTrip.second !== expected.second
  ) return undefined;
  return result.toISOString();
}

/** Display a stored UTC instant as an Amazon-market-local datetime-local value. */
export function toYaldaMarketDateTimeInput(
  value: string | null,
  market: YaldaAmazonMarket
): string {
  if (!value) return "";
  const date = new Date(value);
  if (!Number.isFinite(date.getTime())) return "";
  const parts = getYaldaMarketDateParts(date, market);
  return `${parts.year}-${pad(parts.month)}-${pad(parts.day)}T${pad(parts.hour)}:${pad(parts.minute)}:${pad(parts.second)}`;
}

/** Coupon dates are stored as UTC-encoded wall times shared by all marketplaces. */
export function fromYaldaSharedDateTimeInput(value: string): string | null | undefined {
  if (!value) return null;
  const match = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})(?::(\d{2}))?$/.exec(value);
  if (!match) return undefined;
  const [, yearText, monthText, dayText, hourText, minuteText, secondText = "0"] = match;
  const date = new Date(0);
  date.setUTCFullYear(Number(yearText), Number(monthText) - 1, Number(dayText));
  date.setUTCHours(Number(hourText), Number(minuteText), Number(secondText), 0);
  if (
    date.getUTCFullYear() !== Number(yearText) ||
    date.getUTCMonth() !== Number(monthText) - 1 ||
    date.getUTCDate() !== Number(dayText) ||
    date.getUTCHours() !== Number(hourText) ||
    date.getUTCMinutes() !== Number(minuteText) ||
    date.getUTCSeconds() !== Number(secondText)
  ) return undefined;
  return date.toISOString();
}

export function toYaldaSharedDateTimeInput(value: string | null): string {
  if (!value) return "";
  const date = new Date(value);
  if (!Number.isFinite(date.getTime())) return "";
  return `${date.getUTCFullYear()}-${pad(date.getUTCMonth() + 1)}-${pad(date.getUTCDate())}T${pad(date.getUTCHours())}:${pad(date.getUTCMinutes())}:${pad(date.getUTCSeconds())}`;
}

export function formatYaldaSharedDateTime(
  value: string,
  language: Language,
  inclusiveEnd = false
): string {
  const date = new Date(value);
  if (!Number.isFinite(date.getTime())) return value;
  if (inclusiveEnd) date.setUTCSeconds(date.getUTCSeconds() - 1);
  const locale =
    language === "fa" ? "fa-AF-u-ca-gregory" : language === "ps" ? "ps-AF-u-ca-gregory" : "en-US";
  return new Intl.DateTimeFormat(locale, {
    calendar: "gregory",
    timeZone: "UTC",
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(date);
}
