import type { Language } from "@/blackfriday/redesign/data/yalda-wheel/catalog";
import { hafezFortunes } from "./hafezFortunes";
import { yaldaWheelCopy } from "./yaldaWheel";

export const YALDA_STORY_MAX_LENGTH = 200;
const languages: readonly string[] = ["fa", "en", "ps"];

function safeHttpOrigin(value: string): string | null {
  if (!/^https?:\/\//i.test(value)) return null;
  try {
    const parsed = new URL(value);
    if (!["https:", "http:"].includes(parsed.protocol) || !parsed.hostname)
      return null;
    // URL.origin deliberately discards credentials, paths, queries and fragments.
    return parsed.origin;
  } catch {
    return null;
  }
}

export function buildYaldaUrl(
  origin: string,
  language: Language,
  storyId: string
): string | null {
  if (
    !languages.includes(language) ||
    !hafezFortunes.some(item => item.id === storyId)
  )
    return null;
  const safeOrigin = safeHttpOrigin(origin);
  if (!safeOrigin) return null;
  const url = new URL(`/yalda/${language}`, safeOrigin);
  url.searchParams.set("via", "friend");
  url.searchParams.set("story", storyId);
  return url.toString();
}

export function limitYaldaStory(story: string): string {
  const limited = story.trim().slice(0, YALDA_STORY_MAX_LENGTH);
  // Do not leave half an emoji/surrogate pair at the textarea's UTF-16 limit.
  return limited.replace(/[\uD800-\uDBFF]$/, "");
}

export function makeYaldaInvitation(
  language: Language,
  storyId: string,
  story: string,
  url: string
): string {
  const fortune = hafezFortunes.find(item => item.id === storyId);
  const safeUrl = buildYaldaUrl(url, language, storyId);
  if (!fortune || !safeUrl || !languages.includes(language)) return "";
  const copy = yaldaWheelCopy[language];
  const lines = [
    copy.introRayhana,
    "",
    ...fortune.couplet,
    `${copy.sourceAuthor} — ${copy.sourceGhazal} ${new Intl.NumberFormat(language === "fa" ? "fa-AF" : language === "ps" ? "ps-AF" : "en").format(fortune.source.ghazal)}`,
    fortune.source.url,
    "",
    `${copy.reflectionLabel}: ${fortune.reflection[language]}`,
    fortune.question[language],
  ];
  const optionalStory = limitYaldaStory(story);
  if (optionalStory) lines.push("", optionalStory);
  lines.push("", safeUrl);
  // Plain text only. React handles HTML escaping when the card displays this string.
  return lines.join("\n");
}
