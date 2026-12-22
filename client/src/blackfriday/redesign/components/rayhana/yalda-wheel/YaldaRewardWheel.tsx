import React, {
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import {
  AlertCircle,
  CheckCircle2,
  Copy,
  Download,
  Gift,
  Loader2,
  RotateCw,
  ShieldCheck,
  Volume2,
  VolumeX,
} from "lucide-react";
import { type Language } from "@/blackfriday/redesign/data/yalda-wheel/catalog";
import { createYaldaWheelSound } from "@/blackfriday/redesign/lib/yaldaWheelSound";
import type { HafezFortune } from "@/blackfriday/redesign/data/yalda-wheel/hafezFortunes";
import YaldaSharePanel from "./YaldaSharePanel";
import {
  yaldaEmailCopy,
  type YaldaEmailPreference,
} from "@/blackfriday/redesign/data/yalda-wheel/yaldaEmail";
import {
  deliverYaldaWheelResult,
  getYaldaCouponAvailability,
  NoActiveYaldaCouponsError,
  requestYaldaRewardSelection,
  YaldaIpSpinLimitError,
  type YaldaAmazonMarket,
  type YaldaRewardSelection,
} from "@/lib/api";
import { yaldaSocialCopy } from "@/blackfriday/redesign/data/yalda-wheel/yaldaSocial";
import {
  getFixedYaldaCouponValidityWindow,
  fromYaldaMarketDateTimeInput,
  isYaldaAmazonMarket,
} from "@/blackfriday/redesign/data/yalda-wheel/marketTimezones";
import { rayhanaSupportWhatsAppUrl } from "@/blackfriday/redesign/data/refinedCampaign";
import { emitYaldaJourney } from "@/blackfriday/redesign/data/yalda-wheel/yaldaJourney";
import {
  buildYaldaRewardCardSvg,
  getYaldaRewardCard,
  rewardBoundaryOrdinal,
  rewardNormalizeRotation,
  rewardFormatNumber,
  rewardPercent,
  rewardRotationForSector,
  rewardSectorCenter,
  rewardSectorPath,
  rewardSpinDuration,
  yaldaRewardCopy,
  createYaldaWheelSegments,
  type YaldaRewardCard,
  type YaldaWheelSegment,
  type RewardKind,
} from "@/blackfriday/redesign/data/yalda-wheel/yaldaRewards";

type RewardPhase =
  | "loading"
  | "ready"
  | "spinning"
  | "complete"
  | "noCoupons"
  | "limitReached"
  | "unavailable";
type RewardState = {
  phase: RewardPhase;
  selected: RewardKind | null;
  selection: YaldaRewardSelection | null;
  segments: YaldaWheelSegment[];
  restored: boolean;
  rotation: number;
  duration: number;
  reveal: boolean;
  forceMotion: boolean;
  replaying: boolean;
  spinLimit: number;
  spinsUsed: number;
  spinsRemaining: number;
};
const initialState: RewardState = {
  phase: "loading",
  selected: null,
  selection: null,
  segments: [],
  restored: false,
  rotation: 0,
  duration: 0,
  reveal: false,
  forceMotion: false,
  replaying: false,
  spinLimit: 1,
  spinsUsed: 0,
  spinsRemaining: 0,
};

const YALDA_REWARD_STORAGE_KEY = "rayhana:yalda-reward-selection";

const yaldaMarketplaceLabel = (marketplace: "AMAZON" | "SHOPINO24") =>
  marketplace === "AMAZON" ? "Amazon" : "Shopino24";

function readSavedSelection(): YaldaRewardSelection | null {
  try {
    const raw = window.localStorage.getItem(YALDA_REWARD_STORAGE_KEY);
    if (!raw) return null;
    const value = JSON.parse(raw) as Partial<YaldaRewardSelection>;
    if (
      typeof value.selectionId !== "string" ||
      (value.code !== null && typeof value.code !== "string") ||
      typeof value.rewardKind !== "string" ||
      !isYaldaAmazonMarket(value.market) ||
      (value.marketplace != null &&
        value.marketplace !== "AMAZON" &&
        value.marketplace !== "SHOPINO24") ||
      (value.validFrom != null && typeof value.validFrom !== "string") ||
      (value.validUntil != null && typeof value.validUntil !== "string")
    )
      return null;
    const hasOldYaldaValidity =
      !value.validFrom ||
      value.validUntil === "2026-12-31T00:00:00.000Z" ||
      (value.validFrom === "2026-12-21T00:00:00.000Z" &&
        value.validUntil === "2026-12-23T00:00:00.000Z");
    if (hasOldYaldaValidity) {
      const validFrom = fromYaldaMarketDateTimeInput(
        "2026-12-21T00:00:00",
        value.market
      );
      const validUntil = fromYaldaMarketDateTimeInput(
        "2026-12-23T00:00:00",
        value.market
      );
      if (validFrom && validUntil) {
        const corrected = {
          ...value,
          marketplace: value.marketplace ?? "AMAZON",
          validFrom,
          validUntil,
        } as YaldaRewardSelection;
        saveSelection(corrected);
        return corrected;
      }
    }
    return {
      ...value,
      marketplace: value.marketplace ?? "AMAZON",
    } as YaldaRewardSelection;
  } catch {
    return null;
  }
}

function saveSelection(selection: YaldaRewardSelection) {
  try {
    window.localStorage.setItem(
      YALDA_REWARD_STORAGE_KEY,
      JSON.stringify(selection)
    );
  } catch {
    // Keep the result available for the current page even if browser storage is blocked.
  }
}

function ensureRewardSegment(segments: YaldaWheelSegment[], kind: RewardKind) {
  if (segments.some(segment => segment.rewardKinds.includes(kind)))
    return segments;
  const fallback = createYaldaWheelSegments({}, { includeKind: kind }).find(
    segment => segment.rewardKinds.includes(kind)
  );
  return fallback ? [...segments, fallback] : segments;
}

function newWheelRequestId(): string {
  const cryptoApi = globalThis.crypto;
  if (typeof cryptoApi?.randomUUID === "function")
    return cryptoApi.randomUUID();
  const bytes = new Uint8Array(16);
  if (cryptoApi?.getRandomValues) cryptoApi.getRandomValues(bytes);
  else
    for (let index = 0; index < bytes.length; index++)
      bytes[index] = Math.floor(Math.random() * 256);
  bytes[6] = (bytes[6] & 0x0f) | 0x40;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  const hex = Array.from(bytes, byte => byte.toString(16).padStart(2, "0"));
  return `${hex.slice(0, 4).join("")}-${hex.slice(4, 6).join("")}-${hex.slice(6, 8).join("")}-${hex.slice(8, 10).join("")}-${hex.slice(10).join("")}`;
}

/** Browser-local participation only, not verified identity or a production prize ledger. */
export function useYaldaRewardWheel(
  language: Language,
  market: YaldaAmazonMarket | ""
) {
  const activeMarket = isYaldaAmazonMarket(market) ? market : "US";
  const [state, setState] = useState<RewardState>(initialState);
  const mounted = useRef(false);
  const inFlight = useRef(false);
  const phase = useRef<RewardPhase>("loading");
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const generation = useRef(0);

  function commit(next: RewardState) {
    if (!mounted.current) return;
    phase.current = next.phase;
    setState(next);
  }
  function fail(error: unknown) {
    inFlight.current = false;
    commit({
      ...initialState,
      phase:
        error instanceof NoActiveYaldaCouponsError
          ? "noCoupons"
          : error instanceof YaldaIpSpinLimitError
            ? "limitReached"
            : "unavailable",
      spinLimit:
        error instanceof YaldaIpSpinLimitError
          ? error.spinLimit
          : state.spinLimit,
      spinsUsed:
        error instanceof YaldaIpSpinLimitError
          ? error.spinsUsed
          : state.spinsUsed,
      spinsRemaining:
        error instanceof YaldaIpSpinLimitError ? 0 : state.spinsRemaining,
      segments: state.segments.length
        ? state.segments
        : createYaldaWheelSegments({}),
    });
  }
  useEffect(() => {
    mounted.current = true;
    inFlight.current = false;
    commit({ ...initialState, phase: "loading" });
    const revision = ++generation.current;
    const active = () => mounted.current && revision === generation.current;
    void getYaldaCouponAvailability(activeMarket)
      .then(availability => {
        if (!active()) return;
        const savedSelection = readSavedSelection();
        if (savedSelection) {
          const segments = createYaldaWheelSegments(
            {},
            {
              includeKind: savedSelection.rewardKind,
              configuredKinds: availability.configuredKinds,
            }
          );
          const selectedSegmentIndex = segments.findIndex(segment =>
            segment.rewardKinds.includes(savedSelection.rewardKind)
          );
          commit({
            ...initialState,
            phase: "complete",
            selected: savedSelection.rewardKind,
            selection: savedSelection,
            segments,
            rotation:
              selectedSegmentIndex >= 0
                ? rewardNormalizeRotation(
                    -rewardSectorCenter(selectedSegmentIndex, segments)
                  )
                : initialState.rotation,
            restored: true,
            spinLimit: availability.spinLimit,
            spinsUsed: availability.spinsUsed,
            spinsRemaining: availability.spinsRemaining,
          });
          return;
        }
        commit({
          ...initialState,
          phase: !availability.available
            ? "noCoupons"
            : availability.spinsRemaining > 0
              ? "ready"
              : "limitReached",
          segments: createYaldaWheelSegments(
            {},
            {
              configuredKinds: availability.configuredKinds,
            }
          ),
          spinLimit: availability.spinLimit,
          spinsUsed: availability.spinsUsed,
          spinsRemaining: availability.spinsRemaining,
        });
      })
      .catch(error => {
        if (active()) fail(error);
      });
    return () => {
      mounted.current = false;
      generation.current++;
      if (timer.current !== null) {
        clearTimeout(timer.current);
        timer.current = null;
      }
    };
    // Hydration stays after SSR and reads the same campaign result in every language.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeMarket]);

  function animate(
    selection: YaldaRewardSelection,
    requestMotion: boolean,
    skipMotion: boolean,
    spinStatus: Pick<RewardState, "spinLimit" | "spinsUsed" | "spinsRemaining">
  ) {
    const selected = selection.rewardKind;
    const segments = ensureRewardSegment(state.segments, selected);
    const index = segments.findIndex(segment =>
      segment.rewardKinds.includes(selected)
    );
    const rotation = rewardRotationForSector(index, segments, state.rotation);
    const reducedMotion =
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const duration = skipMotion
      ? 0
      : rewardSpinDuration(reducedMotion && !requestMotion);
    const forceMotion = !skipMotion && requestMotion;
    const revision = ++generation.current;
    const finish = () => {
      if (!mounted.current || revision !== generation.current) return;
      timer.current = null;
      commit({
        phase: "complete",
        selected,
        selection,
        segments,
        restored: false,
        rotation: rewardNormalizeRotation(-rewardSectorCenter(index, segments)),
        duration: 0,
        reveal: duration > 0,
        forceMotion,
        replaying: false,
        ...spinStatus,
      });
      inFlight.current = false;
    };
    if (duration === 0) finish();
    else {
      commit({
        phase: "spinning",
        selected: null,
        selection: null,
        segments,
        restored: false,
        rotation,
        duration,
        reveal: false,
        forceMotion,
        replaying: false,
        ...spinStatus,
      });
      timer.current = setTimeout(finish, duration);
    }
  }

  async function spin(
    requestMotion = false,
    skipMotion = false
  ): Promise<boolean> {
    if (
      !mounted.current ||
      inFlight.current ||
      (phase.current !== "ready" && phase.current !== "complete") ||
      state.spinsRemaining <= 0 ||
      !activeMarket
    )
      return false;
    inFlight.current = true;
    const revision = ++generation.current;
    const active = () => mounted.current && revision === generation.current;
    commit({
      ...state,
      phase: "loading",
      selected: null,
      selection: null,
      reveal: false,
    });
    try {
      const result = await requestYaldaRewardSelection(
        newWheelRequestId(),
        activeMarket
      );
      if (!active()) return false;
      saveSelection(result.selection);
      animate(result.selection, requestMotion, skipMotion, {
        spinLimit: result.spinLimit,
        spinsUsed: result.spinsUsed,
        spinsRemaining: result.spinsRemaining,
      });
      return true;
    } catch (error) {
      if (active()) fail(error);
      return false;
    }
  }
  return { ...state, spin };
}

/**
 * Rasterize the standalone card artwork before downloading so it opens as a common PNG image.
 */
export async function downloadYaldaRewardCard(
  card: YaldaRewardCard
): Promise<void> {
  const urlApi = globalThis.URL;
  if (
    typeof document === "undefined" ||
    typeof urlApi?.createObjectURL !== "function" ||
    typeof urlApi.revokeObjectURL !== "function"
  )
    throw new Error("Image download is unavailable");
  const blob = new Blob([buildYaldaRewardCardSvg(card)], {
    type: "image/svg+xml;charset=utf-8",
  });
  const svgUrl = urlApi.createObjectURL(blob);
  const revoke = urlApi.revokeObjectURL.bind(urlApi);
  let pngUrl: string | null = null;
  let initiated = false;
  let anchor: HTMLAnchorElement | null = null;
  try {
    const image = new Image();
    await new Promise<void>((resolve, reject) => {
      image.onload = () => resolve();
      image.onerror = () =>
        reject(new Error("Coupon card image could not be rendered"));
      image.src = svgUrl;
    });

    const canvas = document.createElement("canvas");
    canvas.width = 1800;
    canvas.height = 1520;
    const context = canvas.getContext("2d");
    if (!context) throw new Error("PNG rendering is unavailable");
    context.drawImage(image, 0, 0, canvas.width, canvas.height);
    const pngBlob = await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob(
        value =>
          value ? resolve(value) : reject(new Error("PNG encoding failed")),
        "image/png"
      );
    });
    pngUrl = urlApi.createObjectURL(pngBlob);
    anchor = document.createElement("a");
    anchor.href = pngUrl;
    anchor.download = `RAYHANA-YALDA-${card.kind}-${card.language}.png`;
    anchor.style.display = "none";
    document.body.appendChild(anchor);
    anchor.click();
    initiated = true;
  } finally {
    anchor?.remove();
    revoke(svgUrl);
    if (pngUrl) {
      if (initiated) setTimeout(() => revoke(pngUrl!), 60_000);
      else revoke(pngUrl);
    }
  }
}

export function YaldaRewardTicket({
  selection,
  language,
  showCode = true,
}: {
  selection: YaldaRewardSelection;
  language: Language;
  showCode?: boolean;
}) {
  const kind = selection.rewardKind;
  const card = getYaldaRewardCard(kind, language);
  const code = selection.code;
  const copy = yaldaRewardCopy[language];
  const isGift = kind === "mandolineGift";
  const validityWindow = getFixedYaldaCouponValidityWindow(
    selection.marketplace,
    selection.market,
    language
  );
  return (
    <article className="y-reward-ticket y-reward-ticket--coupon">
      <div className="y-reward-ticket-head">
        <span>RAYHANA</span>
        <span className="y-reward-ticket-stamp">{copy.resultLabel}</span>
      </div>
      <h3 className="y-reward-ticket-title font-serif">{card.title}</h3>
      <p className="y-reward-amount" dir="ltr">
        {card.amount}
      </p>
      <p className="y-reward-scope">{card.scope}</p>
      {showCode && !isGift && code && (
        <div className="y-reward-code">
          <code dir="ltr">{code}</code>
        </div>
      )}
      <div className="y-reward-ticket-footer">
        <p>{isGift ? copy.giftResultWarning : copy.resultWarning}</p>
        <p>
          {copy.marketLabel}: {yaldaMarketplaceLabel(selection.marketplace)}
        </p>
        <p>{copy.availability}</p>
        <p>
          {copy.validFromLabel}: {validityWindow.validFrom}
        </p>
        <p>
          {copy.validUntilLabel}: {validityWindow.validUntil}
        </p>
      </div>
    </article>
  );
}

/** Scroll only the dialog's body, never the page behind it. */
export function scrollRewardWithinModal(
  element: HTMLElement | null,
  align: "center" | "nearest" | "start" = "nearest"
): void {
  const viewport = element?.closest<HTMLElement>(".y-experience-body");
  if (!element || !viewport) return;
  const box = viewport.getBoundingClientRect();
  const target = element.getBoundingClientRect();
  const inset = 16;
  let delta = 0;
  if (align === "center")
    delta = target.top - box.top - (box.height - target.height) / 2;
  else if (align === "start") delta = target.top - box.top - inset;
  else if (target.bottom > box.bottom - inset)
    delta = target.bottom - box.bottom + inset;
  else if (target.top < box.top + inset) delta = target.top - box.top - inset;
  const max = Math.max(0, viewport.scrollHeight - viewport.clientHeight);
  viewport.scrollTop = Math.min(max, Math.max(0, viewport.scrollTop + delta));
}

export default function YaldaRewardWheel({
  language,
  market,
  focusResult = false,
  fortune,
  onExploreProducts,
  deliveryPreference = { mode: "screen" },
}: {
  language: Language;
  market: YaldaAmazonMarket | "";
  focusResult?: boolean;
  fortune?: HafezFortune;
  onExploreProducts?: () => void;
  deliveryPreference?: YaldaEmailPreference;
}) {
  const copy = yaldaRewardCopy[language];
  const deliveryCopy = yaldaEmailCopy[language];
  const timeZoneMarket = isYaldaAmazonMarket(market) ? market : "US";
  const wheel = useYaldaRewardWheel(language, timeZoneMarket);
  const id = useId();
  const titleId = `${id}-reward-title`;
  const warningId = `${id}-reward-warning`;
  const motionNoteId = `${id}-reward-motion-note`;
  const [status, setStatus] = useState("");
  const [manualCopy, setManualCopy] = useState(false);
  const [copying, setCopying] = useState(false);
  const [soundOn, setSoundOn] = useState(true);
  const [soundError, setSoundError] = useState("");
  const [reducedMotion, setReducedMotion] = useState(false);
  const [acceptedCycle, setAcceptedCycle] = useState(0);
  const [showCodeOnScreen, setShowCodeOnScreen] = useState(false);
  const [deliveryStatus, setDeliveryStatus] = useState<
    "pending" | "sent" | "failed" | null
  >(null);
  const [deliveryRetry, setDeliveryRetry] = useState(0);
  const deliveryAttempted = useRef("");
  const visibleResult = wheel.phase === "complete" ? wheel.selected : null;
  const isGift = visibleResult === "mandolineGift";
  const exposeCode =
    !isGift && (deliveryPreference.mode === "screen" || showCodeOnScreen);
  const displayPhase = wheel.phase;
  const mounted = useRef(false);
  const revision = useRef(0);
  const copyLock = useRef(false);
  const code =
    visibleResult && !isGift ? (wheel.selection?.code ?? null) : null;
  const spinning = wheel.phase === "spinning";
  const resultRef = useRef<HTMLDivElement | null>(null);
  const frameRef = useRef<HTMLDivElement | null>(null);
  const discRef = useRef<SVGSVGElement | null>(null);
  const soundOnRef = useRef(true);
  const soundRef = useRef<ReturnType<typeof createYaldaWheelSound> | null>(
    null
  );
  const soundPhase = useRef<RewardPhase>(wheel.phase);
  const completionReported = useRef(false);

  useEffect(() => {
    mounted.current = true;
    const motionQuery =
      typeof window.matchMedia === "function"
        ? window.matchMedia("(prefers-reduced-motion: reduce)")
        : null;
    const updateMotionPreference = () => {
      if (mounted.current) setReducedMotion(Boolean(motionQuery?.matches));
    };
    updateMotionPreference();
    if (typeof motionQuery?.addEventListener === "function")
      motionQuery.addEventListener("change", updateMotionPreference);
    else motionQuery?.addListener?.(updateMotionPreference);
    return () => {
      mounted.current = false;
      if (typeof motionQuery?.removeEventListener === "function")
        motionQuery.removeEventListener("change", updateMotionPreference);
      else motionQuery?.removeListener?.(updateMotionPreference);
      revision.current++;
      soundRef.current?.dispose();
    };
  }, []);
  useEffect(() => {
    revision.current++;
    setStatus("");
    setManualCopy(false);
  }, [language]);

  useLayoutEffect(() => {
    if (!focusResult || !visibleResult || !resultRef.current) return;
    resultRef.current.focus({ preventScroll: true });
    // The result also contains forms/sharing; expose its beginning, never its bottom.
    scrollRewardWithinModal(resultRef.current, "start");
    // Revealing the same code removes its button; return focus to the result.
  }, [visibleResult, focusResult, showCodeOnScreen]);

  useEffect(() => {
    if (!visibleResult || wheel.restored || completionReported.current) return;
    completionReported.current = true;
    emitYaldaJourney("wheel_complete", language);
  }, [visibleResult, wheel.restored, language, acceptedCycle]);

  useEffect(() => {
    if (
      !visibleResult ||
      !wheel.selection ||
      deliveryPreference.mode !== "email"
    )
      return;
    const attemptKey = `${deliveryPreference.requestId}:${wheel.selection.selectionId}:${deliveryRetry}`;
    if (deliveryAttempted.current === attemptKey) return;
    deliveryAttempted.current = attemptKey;
    setDeliveryStatus("pending");
    void deliverYaldaWheelResult({
      requestId: deliveryPreference.requestId,
      selectionId: wheel.selection.selectionId,
      email: deliveryPreference.email,
      language,
      marketingConsent: deliveryPreference.marketingConsent,
    })
      .then(result => setDeliveryStatus(result.sent ? "sent" : "failed"))
      .catch(() => setDeliveryStatus("failed"));
  }, [
    visibleResult,
    wheel.selection,
    deliveryPreference,
    language,
    deliveryRetry,
  ]);

  useEffect(() => {
    const previousPhase = soundPhase.current;
    soundPhase.current = wheel.phase;
    if (!spinning) {
      if (
        previousPhase === "spinning" &&
        wheel.phase === "complete" &&
        soundOnRef.current
      )
        soundRef.current?.finish();
      else soundRef.current?.stop();
      return;
    }
    const disc = discRef.current;
    if (!disc || typeof requestAnimationFrame !== "function") return;
    // Observe rendered CSS rotation, so taps follow the same deceleration the eye sees.
    const angle = () => {
      const matrix = getComputedStyle(disc).transform.match(
        /^matrix(?:3d)?\(([^)]+)\)$/
      );
      if (!matrix) return 0;
      const values = matrix[1].split(",").map(Number);
      return rewardNormalizeRotation(
        (Math.atan2(values[1], values[0]) * 180) / Math.PI
      );
    };
    let previousAngle = angle();
    let travelled = previousAngle;
    let lastSector = rewardBoundaryOrdinal(travelled, wheel.segments);
    let frame = 0;
    const tick = () => {
      const current = angle();
      const delta = rewardNormalizeRotation(current - previousAngle);
      previousAngle = current;
      // Never burst through missed taps if a background tab skips frames.
      if (delta < 180) travelled += delta;
      const sector = rewardBoundaryOrdinal(travelled, wheel.segments);
      if (sector > lastSector && soundOnRef.current) soundRef.current?.tick();
      lastSector = sector;
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [wheel.phase, wheel.segments, spinning]);

  function soundController() {
    soundRef.current ??= createYaldaWheelSound(() => {
      if (mounted.current) setSoundError(copy.soundUnavailable);
    });
    return soundRef.current;
  }
  function toggleSound() {
    soundOnRef.current = !soundOnRef.current;
    setSoundOn(soundOnRef.current);
    setSoundError("");
    if (!soundOnRef.current) soundRef.current?.stop();
    else if (spinning) soundController().start();
  }
  async function startSpin(withMotion: boolean) {
    if (copyLock.current) return;
    const motionReducedNow =
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const accepted = await wheel.spin(withMotion, !withMotion);
    if (!accepted || !mounted.current) return;
    completionReported.current = false;
    emitYaldaJourney("wheel_start", language);
    setAcceptedCycle(cycle => cycle + 1);
    setReducedMotion(motionReducedNow);
    revision.current++;
    setStatus("");
    setManualCopy(false);
    setSoundError("");
    if (soundOnRef.current && withMotion) soundController().start();
    else soundRef.current?.stop();
    scrollRewardWithinModal(frameRef.current, "center");
  }

  async function copyCode() {
    if (!exposeCode || !code || copyLock.current || !mounted.current) return;
    copyLock.current = true;
    setCopying(true);
    setStatus("");
    const currentRevision = revision.current;
    try {
      if (typeof navigator?.clipboard?.writeText !== "function")
        throw new Error("Clipboard unavailable");
      await navigator.clipboard.writeText(code);
      if (mounted.current && revision.current === currentRevision) {
        setStatus(copy.copied);
        setManualCopy(false);
      }
    } catch {
      if (mounted.current && revision.current === currentRevision) {
        setStatus(copy.copyFailed);
        setManualCopy(true);
      }
    } finally {
      if (mounted.current) {
        copyLock.current = false;
        setCopying(false);
      }
    }
  }
  async function download() {
    if (!exposeCode || !mounted.current || !visibleResult) return;
    try {
      if (!wheel.selection?.code) return;
      const validityWindow = getFixedYaldaCouponValidityWindow(
        wheel.selection.marketplace,
        wheel.selection.market,
        language
      );
      await downloadYaldaRewardCard({
        ...getYaldaRewardCard(visibleResult, language),
        code: wheel.selection.code,
        market: yaldaMarketplaceLabel(wheel.selection.marketplace),
        validFrom: validityWindow.validFrom,
        validUntil: validityWindow.validUntil,
      });
      setStatus(copy.downloaded);
    } catch {
      setStatus(copy.downloadFailed);
    }
  }
  const phaseStatus =
    wheel.phase === "loading"
      ? copy.loading
      : spinning
        ? copy.spinning
        : wheel.phase === "noCoupons"
          ? copy.noActiveCoupons
          : wheel.phase === "limitReached"
            ? copy.spinLimitReached
            : wheel.phase === "unavailable"
              ? copy.unavailable
              : wheel.phase === "ready" || wheel.phase === "complete"
                ? wheel.spinsRemaining > 0
                  ? language === "fa" && wheel.spinsRemaining === 1
                    ? copy.spinsRemainingOne
                    : copy.spinsRemaining.replace(
                        "{count}",
                        rewardFormatNumber(wheel.spinsRemaining, language)
                      )
                  : copy.spinLimitReached
                : "";

  return (
    <section
      id="yalda-gift-wheel"
      className="y-reward-section"
      data-phase={displayPhase}
      lang={language === "fa" ? "fa-AF" : language === "ps" ? "ps-AF" : "en"}
      dir={language === "en" ? "ltr" : "rtl"}
      aria-labelledby={titleId}
    >
      <div className="y-reward-panel">
        <header className="y-reward-heading">
          <p className="y-reward-eyebrow">{copy.eyebrow}</p>
          <h2 className="y-reward-title font-serif" id={titleId}>
            {copy.title}
          </h2>
        </header>
        <div className="y-reward-warning" id={warningId}>
          <ShieldCheck size={19} aria-hidden="true" />
          <p>
            <strong>{copy.previewBadge}</strong>
            {copy.warning}
          </p>
        </div>
        {!visibleResult && (
          <p className="y-reward-motion-note" id={motionNoteId}>
            {reducedMotion ? copy.reducedMotionNote : copy.motionNote}
          </p>
        )}
        <button
          className="y-reward-sound"
          type="button"
          aria-pressed={soundOn}
          onClick={toggleSound}
        >
          {soundOn ? (
            <Volume2 size={17} aria-hidden="true" />
          ) : (
            <VolumeX size={17} aria-hidden="true" />
          )}
          {soundOn ? copy.soundOn : copy.soundOff}
        </button>
        {soundError && (
          <p className="y-reward-sound-status" role="status">
            {soundError}
          </p>
        )}
        <figure className="y-reward-figure" aria-label={copy.wheelLabel}>
          <div
            className="y-reward-frame"
            ref={frameRef}
            data-spinning={spinning}
            dir="ltr"
            aria-hidden="true"
          >
            <span className="y-reward-pointer" />
            <svg
              className="y-reward-disc"
              ref={discRef}
              viewBox="0 0 360 360"
              width="360"
              height="360"
              focusable="false"
              data-spinning={spinning}
              data-motion-requested={wheel.forceMotion}
              style={{
                transform: `rotate(${wheel.rotation}deg)`,
                transitionDuration: `${wheel.duration}ms`,
              }}
            >
              <circle
                cx="180"
                cy="180"
                r="176"
                fill="#5B1028"
                stroke="#C9A45C"
                strokeWidth="2"
              />
              {wheel.segments.map((segment, index) => (
                <g key={segment.id} data-reward={segment.id}>
                  <path
                    d={rewardSectorPath(index, wheel.segments)}
                    fill={segment.fill}
                    stroke="#C9A45C"
                    strokeWidth=".9"
                  />
                  <g
                    transform={`rotate(${rewardSectorCenter(index, wheel.segments)} 180 180)`}
                    fill={segment.ink}
                  >
                    <text
                      className="y-reward-slice-amount"
                      x="180"
                      y="77"
                      textAnchor="middle"
                      direction={language === "en" ? "ltr" : "rtl"}
                    >
                      {segment.percent === 0
                        ? language === "en"
                          ? "Gift"
                          : language === "fa"
                            ? "هدیه"
                            : "ډالۍ"
                        : rewardPercent(segment.percent, language)}
                    </text>
                    <text
                      className="y-reward-slice-label"
                      x="180"
                      y="97"
                      textAnchor="middle"
                      direction={language === "en" ? "ltr" : "rtl"}
                      lang={language}
                    >
                      {segment.label[language]}
                    </text>
                  </g>
                </g>
              ))}
              <circle
                cx="180"
                cy="180"
                r="165"
                fill="none"
                stroke="#C9A45C"
                strokeWidth="1.5"
              />
              <circle
                cx="180"
                cy="180"
                r="170"
                fill="none"
                stroke="#C9A45C"
                strokeWidth="1"
                strokeDasharray="1 6"
              />
            </svg>
            <span className="y-reward-hub">
              <Gift size={27} strokeWidth={1.5} />
              <span>RAYHANA</span>
            </span>
          </div>
        </figure>
        <button
          className="y-reward-spin"
          type="button"
          onClick={() => startSpin(true)}
          disabled={
            copying ||
            (wheel.phase !== "ready" && wheel.phase !== "complete") ||
            wheel.spinsRemaining <= 0
          }
          aria-describedby={`${warningId} ${motionNoteId}`}
        >
          {visibleResult ? (
            <ShieldCheck size={19} aria-hidden="true" />
          ) : (
            <RotateCw size={19} aria-hidden="true" />
          )}
          {spinning
            ? copy.spinning
            : wheel.spinsRemaining <= 0 || wheel.phase === "limitReached"
              ? copy.spinLimitReached
              : visibleResult
                ? copy.replay
                : copy.spin}
        </button>
        <div
          className="y-reward-result"
          ref={resultRef}
          data-reveal={visibleResult && wheel.reveal ? "new" : "none"}
          data-motion-requested={wheel.forceMotion}
          tabIndex={focusResult && visibleResult ? -1 : undefined}
          aria-label={visibleResult ? copy.resultLabel : undefined}
          aria-busy={spinning}
        >
          {visibleResult && (
            <>
              <YaldaRewardTicket
                selection={wheel.selection!}
                language={language}
                showCode={exposeCode}
              />
              {isGift && (
                <section
                  className="y-reward-gift-claim"
                  aria-labelledby={`${id}-gift-claim`}
                >
                  <h3 className="font-sans" id={`${id}-gift-claim`}>
                    {copy.giftClaimTitle}
                  </h3>
                  <p>{copy.giftClaimInstructions}</p>
                  <div className="y-reward-card-actions">
                    <a
                      className="y-reward-action"
                      href={`${rayhanaSupportWhatsAppUrl}?text=${encodeURIComponent(copy.giftContactMessage)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      {copy.giftWhatsApp}
                    </a>
                    <a
                      className="y-reward-action"
                      href={`mailto:info@rayhana.com?subject=${encodeURIComponent(copy.giftEmailSubject)}&body=${encodeURIComponent(copy.giftContactMessage)}`}
                    >
                      {copy.giftEmail}
                    </a>
                  </div>
                </section>
              )}
              {deliveryPreference.mode === "email" && (
                <section
                  className="y-reward-email-status"
                  aria-labelledby={`${id}-delivery-title`}
                >
                  <h3 className="font-sans" id={`${id}-delivery-title`}>
                    {deliveryCopy.resultTitle}
                  </h3>
                  <p
                    className="y-reward-email-delivery-state"
                    data-delivery-status={deliveryStatus ?? "pending"}
                    role="status"
                    aria-live="polite"
                  >
                    {deliveryStatus === "sent" ? (
                      <CheckCircle2 aria-hidden="true" />
                    ) : deliveryStatus === "failed" ? (
                      <AlertCircle aria-hidden="true" />
                    ) : (
                      <Loader2 className="animate-spin" aria-hidden="true" />
                    )}
                    <span>
                      {deliveryStatus === "pending"
                        ? isGift
                          ? deliveryCopy.giftDeliveryPending
                          : deliveryCopy.deliveryPending
                        : deliveryStatus === "sent"
                          ? isGift
                            ? deliveryCopy.giftDeliverySent
                            : deliveryCopy.deliverySent
                          : deliveryStatus === "failed"
                            ? isGift
                              ? deliveryCopy.giftDeliveryFailed
                              : deliveryCopy.deliveryFailed
                            : isGift
                              ? deliveryCopy.giftDeliveryPending
                              : deliveryCopy.deliveryPending}
                    </span>
                  </p>
                  {!isGift && (
                    <p className="y-reward-email-market-note">
                      {deliveryCopy.resultUnavailable}
                    </p>
                  )}
                  {deliveryStatus === "failed" && (
                    <button
                      className="y-reward-action"
                      type="button"
                      onClick={() => setDeliveryRetry(retry => retry + 1)}
                    >
                      {deliveryCopy.retry}
                    </button>
                  )}
                  {!exposeCode && code && (
                    <button
                      className="y-reward-action y-reward-show-code"
                      type="button"
                      onClick={() => setShowCodeOnScreen(true)}
                    >
                      {deliveryCopy.showCode}
                    </button>
                  )}
                </section>
              )}
              <a
                className="y-reward-products"
                href="#yalda-stores"
                onClick={event => {
                  if (onExploreProducts) {
                    event.preventDefault();
                    emitYaldaJourney("products_open", language);
                    onExploreProducts();
                  }
                }}
              >
                {yaldaSocialCopy[language].products}
              </a>
              {exposeCode && (
                <div className="y-reward-card-actions">
                  {code && (
                    <button
                      className="y-reward-action"
                      type="button"
                      onClick={copyCode}
                      disabled={copying}
                    >
                      <Copy size={17} aria-hidden="true" />
                      {copy.copy}
                    </button>
                  )}
                  <button
                    className="y-reward-action"
                    type="button"
                    onClick={download}
                  >
                    <Download size={17} aria-hidden="true" />
                    {copy.download}
                  </button>
                </div>
              )}
              {exposeCode && manualCopy && code && (
                <label className="y-reward-manual">
                  {copy.manual}
                  <input
                    className="y-reward-manual-code"
                    value={code}
                    readOnly
                    dir="ltr"
                    onFocus={event => event.currentTarget.select()}
                  />
                </label>
              )}
              {fortune && (
                <YaldaSharePanel
                  fortune={fortune}
                  language={language}
                  onExploreProducts={onExploreProducts}
                  hideProductsAction
                />
              )}
            </>
          )}
          <p
            className="y-reward-status"
            role="status"
            aria-live="polite"
            aria-atomic="true"
          >
            {status || phaseStatus}
          </p>
        </div>
      </div>
    </section>
  );
}
