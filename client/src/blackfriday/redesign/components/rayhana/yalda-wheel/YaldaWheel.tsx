import React, { useEffect, useId, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, BookOpen, Check, Gift, RotateCw } from "lucide-react";
import YaldaRewardWheel from "./YaldaRewardWheel";
import YaldaExperienceDialog from "./YaldaExperienceDialog";
import YaldaEmailForm from "./YaldaEmailForm";
import { yaldaEmailCopy, type YaldaEmailPreference } from "@/blackfriday/redesign/data/yalda-wheel/yaldaEmail";
import type { Language } from "@/blackfriday/redesign/data/yalda-wheel/catalog";
import { yaldaSocialCopy } from "@/blackfriday/redesign/data/yalda-wheel/yaldaSocial";
import { emitYaldaJourney } from "@/blackfriday/redesign/data/yalda-wheel/yaldaJourney";
import {
  hafezExcerpt,
  hafezFortunes,
  type HafezFortune,
} from "@/blackfriday/redesign/data/yalda-wheel/hafezFortunes";
import {
  buildYaldaUrl,
  makeYaldaInvitation,
  YALDA_STORY_MAX_LENGTH,
} from "@/blackfriday/redesign/data/yalda-wheel/yaldaInvitation";
import {
  normalizeWheelRotation,
  selectWheelSegment,
  wheelRotationForSegment,
  wheelSpinDuration,
  yaldaWheelCopy,
  yaldaWheelSegments,
} from "@/blackfriday/redesign/data/yalda-wheel/yaldaWheel";

export type YaldaWheelProps = {
  language: Language;
  placement?: "section" | "hero";
  launchLabel?: string;
  productsLabel?: string;
};
type WheelState = {
  phase: "ready" | "spinning" | "complete" | "unavailable";
  rotation: number;
  selected: number | null;
  duration: number;
};

export function useYaldaWheel(bookMode = false) {
  const [state, setState] = useState<WheelState>({
    phase: "ready",
    rotation: 0,
    selected: null,
    duration: 0,
  });
  const locked = useRef(false);
  const rotation = useRef(0);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(
    () => () => {
      if (timer.current !== null) clearTimeout(timer.current);
      locked.current = false;
    },
    []
  );

  function spin(): boolean {
    if (locked.current) return false;
    locked.current = true;
    try {
      const selected = selectWheelSegment();
      const target = wheelRotationForSegment(selected, rotation.current);
      const reducedMotion =
        typeof window !== "undefined" &&
        typeof window.matchMedia === "function" &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const duration = reducedMotion
        ? 0
        : bookMode
          ? 650
          : wheelSpinDuration(false);
      const finish = () => {
        rotation.current = normalizeWheelRotation(target);
        setState({
          phase: "complete",
          rotation: rotation.current,
          selected,
          duration: 0,
        });
        timer.current = null;
        locked.current = false;
      };
      if (!duration) finish();
      else {
        setState({
          phase: "spinning",
          rotation: target,
          selected: null,
          duration,
        });
        timer.current = setTimeout(finish, duration);
      }
    } catch {
      locked.current = false;
      setState(previous => ({
        ...previous,
        phase: "unavailable",
        selected: null,
        duration: 0,
      }));
    }
    return true;
  }
  return { ...state, spin };
}

export function HafezFortuneCard({
  fortune,
  language,
}: {
  fortune: HafezFortune;
  language: Language;
}) {
  const copy = yaldaWheelCopy[language];
  const number = new Intl.NumberFormat(
    language === "fa" ? "fa-AF" : language === "ps" ? "ps-AF" : "en"
  );
  return (
    <div className="y-wheel-fortune" key={fortune.id}>
      <p className="y-wheel-result-title">
        {copy.completed}: {fortune.label[language]}
      </p>
      <blockquote className="y-wheel-poem" lang="fa" dir="rtl">
        {hafezExcerpt(fortune).flatMap((couplet, index) =>
          couplet.map((line, half) => (
            <span key={`${index}-${half}`}>{line}</span>
          ))
        )}
      </blockquote>
      <details className="y-wheel-full-poem">
        <summary>
          {copy.readFullPoem} · {number.format(fortune.poem.length)}{" "}
          {copy.coupletUnit}
        </summary>
        <p className="y-wheel-original-note">{copy.originalTextNote}</p>
        <blockquote
          className="y-wheel-poem y-wheel-poem--complete"
          lang="fa"
          dir="rtl"
        >
          {fortune.poem.map((couplet, index) => (
            <p className="y-wheel-couplet" key={index}>
              {couplet.map((line, half) => (
                <span key={half}>{line}</span>
              ))}
            </p>
          ))}
        </blockquote>
      </details>
      <p className="y-wheel-source">
        <a href={fortune.source.url} target="_blank" rel="noopener noreferrer">
          {copy.sourceAuthor} · {copy.sourceGhazal}{" "}
          {number.format(fortune.source.ghazal)}
        </a>
      </p>
      <h3 className="y-wheel-reflection-label font-sans">{copy.reflectionLabel}</h3>
      <p className="y-wheel-reflection">{fortune.reflection[language]}</p>
      <p className="y-wheel-result-question">{fortune.question[language]}</p>
      <p className="y-wheel-result-note">{copy.resultNote}</p>
    </div>
  );
}

type PreparedInvitation = {
  language: Language;
  fortuneId: string;
  text: string;
};

export default function YaldaWheel({
  language,
  placement = "section",
  launchLabel,
  productsLabel,
}: YaldaWheelProps) {
  const copy = yaldaWheelCopy[language];
  const Arrow = language === "en" ? ArrowRight : ArrowLeft;
  const wheel = useYaldaWheel(true);
  const [sharedFortuneId, setSharedFortuneId] = useState<string | null>(null);
  const [dialog, setDialog] = useState<
    "intention" | "fortune" | "invitation" | "reward" | null
  >(null);
  // Preview preference only: never persist an address or consent with the reward record.
  const [rewardDelivery, setRewardDelivery] =
    useState<YaldaEmailPreference | null>(null);
  const activeDialog = useRef<"intention" | "fortune" | "invitation" | "reward" | null>(null);
  const openerRef = useRef<HTMLElement | null>(null);
  const launcherRef = useRef<HTMLButtonElement | null>(null);
  const inviteFocusPending = useRef(false);
  const productsFocusPending = useRef(false);
  const fortuneCardRef = useRef<HTMLDivElement | null>(null);
  const id = useId();
  const titleId = `${id}-title`;
  const noteId = `${id}-note`;
  const storyId = `${id}-story`;
  const privacyId = `${id}-privacy`;
  const selected =
    wheel.selected === null
      ? hafezFortunes.find(fortune => fortune.id === sharedFortuneId) ?? null
      : yaldaWheelSegments[wheel.selected];
  const [story, setStory] = useState("");
  const [url, setUrl] = useState("");
  const [preparedInvitation, setPreparedInvitation] =
    useState<PreparedInvitation | null>(null);
  const [status, setStatus] = useState("");
  const [manualCopy, setManualCopy] = useState(false);
  const [busy, setBusy] = useState(false);
  const [inbound, setInbound] = useState(false);
  const mounted = useRef(false);
  const revision = useRef(0);
  const pending = useRef<number | null>(null);
  const requestSequence = useRef(0);
  const invitation =
    preparedInvitation?.language === language &&
    preparedInvitation.fortuneId === selected?.id
      ? preparedInvitation.text
      : "";

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      revision.current++;
    };
  }, []);
  // Entry stays quiet: only explicit fortune/reward actions may open a dialog.
  useEffect(() => {
    if (dialog !== "fortune" || !selected || !fortuneCardRef.current) return;
    fortuneCardRef.current.focus({ preventScroll: true });
    fortuneCardRef.current.scrollIntoView?.({ block: "nearest" });
  }, [selected?.id, dialog]);
  useEffect(() => {
    if (typeof window === "undefined") return;
    const location = window.location;
    const built = selected
      ? buildYaldaUrl(location.origin, language, selected.id)
      : "";
    setUrl(built || "");
    const params = new URLSearchParams(location.search);
    const storyId = params.get("story");
    const sharedFortune = params.get("via") === "friend"
      ? hafezFortunes.find(fortune => fortune.id === storyId)
      : undefined;
    setSharedFortuneId(sharedFortune?.id ?? null);
    setInbound(Boolean(sharedFortune));
    if (sharedFortune) showDialog("fortune");
  }, [selected?.id, language]);
  useEffect(() => {
    // Preserve the optional story, but never retain an old-language card or async status.
    revision.current++;
    setPreparedInvitation(null);
    setStatus("");
    setManualCopy(false);
  }, [language]);

  function invalidateInvitation() {
    revision.current++;
    setPreparedInvitation(null);
    setStatus("");
    setManualCopy(false);
  }
  function spin() {
    if (pending.current !== null || !wheel.spin()) return;
    // The hook's synchronous lock prevents repeated clicks from clearing story state.
    invalidateInvitation();
    setStory("");
    showDialog("fortune");
  }
  function showDialog(next: "intention" | "fortune" | "invitation" | "reward" | null) {
    if (
      next &&
      activeDialog.current === null &&
      typeof document !== "undefined"
    ) {
      const active = document.activeElement;
      openerRef.current =
        active instanceof HTMLElement && active !== document.body
          ? active
          : launcherRef.current;
    }
    activeDialog.current = next;
    setDialog(next);
    if (next === "fortune") emitYaldaJourney("fortune_open", language);
    if (next === "reward") emitYaldaJourney("wheel_open", language);
  }
  function openFortune() {
    if (pending.current !== null) return;
    if (placement === "hero" && wheel.phase !== "spinning")
      showDialog("intention");
    else if (!selected && wheel.phase !== "spinning") spin();
    else showDialog("fortune");
  }
  function confirmFortune() {
    if (pending.current !== null) return;
    if (!selected && wheel.phase !== "spinning") spin();
    else showDialog("fortune");
  }
  function returnFocus() {
    // Never steal focus from the next modal during a fortune → reward handoff.
    if (activeDialog.current !== null) return;
    if (productsFocusPending.current && typeof document !== "undefined") {
      productsFocusPending.current = false;
      const products = document.getElementById("yalda-stores");
      if (products) {
        if (!products.hasAttribute("tabindex"))
          products.setAttribute("tabindex", "-1");
        products.focus({ preventScroll: true });
        products.scrollIntoView?.({ block: "start" });
        return;
      }
    }
    if (inviteFocusPending.current && typeof document !== "undefined") {
      inviteFocusPending.current = false;
      const field = document.getElementById(storyId);
      if (field) {
        field.focus({ preventScroll: true });
        field.scrollIntoView?.({ block: "center" });
        return;
      }
    }
    const opener = openerRef.current;
    (opener?.isConnected ? opener : launcherRef.current)?.focus({
      preventScroll: true,
    });
  }
  function prepare() {
    if (!selected || !url || pending.current !== null) return;
    const text = makeYaldaInvitation(language, selected.id, story, url);
    revision.current++;
    setPreparedInvitation(
      text ? { language, fortuneId: selected.id, text } : null
    );
    setManualCopy(false);
    setStatus(text ? copy.prepared : copy.urlUnavailable);
  }
  async function shareInvitation(method: "copy" | "native") {
    if (!invitation || pending.current !== null) return;
    const nav = typeof navigator === "undefined" ? undefined : navigator;
    if (method === "native" && typeof nav?.share !== "function") {
      setStatus(copy.shareUnsupported);
      setManualCopy(true);
      return;
    }
    const request = ++requestSequence.current;
    const currentRevision = revision.current;
    pending.current = request;
    setBusy(true);
    setStatus("");
    try {
      if (method === "copy") {
        if (!nav?.clipboard?.writeText)
          throw new Error("clipboard unavailable");
        await nav.clipboard.writeText(invitation);
      } else {
        await nav!.share({ text: invitation });
      }
      if (mounted.current && currentRevision === revision.current) {
        setStatus(method === "copy" ? copy.copied : copy.handedOff);
        setManualCopy(false);
      }
    } catch (error) {
      if (mounted.current && currentRevision === revision.current) {
        const cancelled =
          method === "native" &&
          typeof error === "object" &&
          error !== null &&
          "name" in error &&
          error.name === "AbortError";
        setStatus(
          cancelled
            ? copy.cancelled
            : method === "copy"
              ? copy.copyFailed
              : copy.shareFailed
        );
        setManualCopy(!cancelled);
      }
    } finally {
      if (pending.current === request) {
        pending.current = null;
        if (mounted.current) setBusy(false);
      }
    }
  }

  const spinning = wheel.phase === "spinning";
  const stepStates = [
    selected ? "done" : "current",
    dialog === "reward"
      ? invitation
        ? "available"
        : "current"
      : selected
        ? "available"
        : "waiting",
    invitation ? "current" : selected ? "available" : "waiting",
  ];
  const stepLabels = [copy.stepFortune, copy.stepInvitation, copy.stepReady];
  const liveStatus =
    status ||
    (spinning
      ? copy.spinning
      : selected
        ? `${copy.completed}: ${selected.label[language]}. ${selected.question[language]}`
        : wheel.phase === "unavailable"
          ? copy.unavailable
          : "");

  return (
    <section
      id="yalda-wheel"
      className={`y-wheel-section${placement === "hero" ? " y-wheel-section--hero" : ""}`}
      dir={language === "en" ? "ltr" : "rtl"}
      lang={language === "fa" ? "fa-AF" : language}
      aria-labelledby={titleId}
    >
      <div className="y-wheel-panel">
        <div className="y-wheel-copy">
          <span className="y-wheel-badge">
            <span aria-hidden="true" />
            {invitation ? copy.badge : copy.progressBadge}
          </span>
          {placement !== "hero" && (
            <p className="y-wheel-eyebrow">{copy.eyebrow}</p>
          )}
          <h2
            className={placement === "hero" ? "sr-only" : "y-wheel-title"}
            id={titleId}
          >
            {copy.title}
          </h2>
          {placement !== "hero" && (
            <p className="y-wheel-intro">{copy.intro}</p>
          )}
          <p className="y-wheel-preview-note" id={noteId}>
            {copy.note}
          </p>
          {inbound && <p className="y-wheel-inbound">{copy.inbound}</p>}
          <ol className="y-wheel-steps" aria-label={copy.stepsLabel}>
              {stepLabels.map((label, index) => {
                const state = stepStates[index];
                return (
                  <li
                    key={label}
                    data-state={state}
                    aria-current={state === "current" ? "step" : undefined}
                  >
                    <span className="y-wheel-step-number" aria-hidden="true">
                      {language === "en" ? index + 1 : ["۱", "۲", "۳"][index]}
                    </span>
                    <span>
                      {label}
                      <small>
                        {state === "done"
                          ? copy.stepDone
                          : state === "current"
                            ? copy.stepCurrent
                            : state === "available"
                              ? copy.stepOptional
                              : copy.stepWaiting}
                      </small>
                    </span>
                  </li>
                );
              })}
          </ol>
        </div>

        <figure className="y-wheel-figure y-wheel-book-figure">
          <div
            className="y-wheel-book-scene"
            data-opening={spinning}
            aria-hidden="true"
          >
            <span className="y-wheel-book-orbit" />
            <div className="y-wheel-book">
              <span className="y-wheel-book-binding" />
              <span className="y-wheel-book-frame" />
              <BookOpen size={54} strokeWidth={1} />
              <span className="y-wheel-book-name">{copy.bookName}</span>
              <span className="y-wheel-book-subtitle">{copy.bookSubtitle}</span>
              <span className="y-wheel-book-brand" lang="en">
                RAYHANA
              </span>
            </div>
          </div>
          <figcaption
            className={
              placement === "hero" && !selected ? "sr-only" : "y-wheel-caption"
            }
          >
            {copy.caption}
          </figcaption>
        </figure>

        <div className="y-wheel-actions">
          <button
            className="y-wheel-spin"
            ref={launcherRef}
            type="button"
            disabled={busy}
            aria-busy={spinning}
            aria-describedby={noteId}
            aria-haspopup="dialog"
            onClick={openFortune}
          >
            <RotateCw size={19} aria-hidden="true" />
            {spinning
              ? copy.spinning
              : selected
                ? copy.viewFortune
                : launchLabel || copy.spin}
          </button>
          {placement === "hero" && (
            <button
              type="button"
              className="y-wheel-spin y-wheel-hero-gift"
              aria-haspopup="dialog"
              disabled={busy}
              onClick={() => showDialog("reward")}
            >
              <Gift size={19} aria-hidden="true" />
              {copy.rewardContinue}
            </button>
          )}
        </div>

        <div className="y-wheel-result">
          {((wheel.phase === "complete" && selected) || placement === "hero") && (
            <>
              {placement === "hero" && (
                <>
                  <div className="y-wheel-hero-secondary-actions">
                    <button type="button" className="y-wheel-action y-wheel-invite-open" aria-haspopup="dialog" disabled={busy || !selected} onClick={() => showDialog("invitation")}>
                      {copy.inviteContinue}
                    </button>
                    <a className="y-hero-products-link" href="#yalda-stores">
                      {productsLabel}
                      <Arrow size={18} aria-hidden="true" />
                    </a>
                  </div>
                  <p className="y-wheel-invite-hint">{copy.inviteHint}</p>
                </>
              )}
              {placement !== "hero" && <div className="y-wheel-result-card y-wheel-invite-card">
                <div>
                  <>
                  <label className="y-wheel-label" htmlFor={storyId}>
                    {copy.question}
                  </label>
                  <textarea
                    id={storyId}
                    maxLength={YALDA_STORY_MAX_LENGTH}
                    value={story}
                    aria-describedby={privacyId}
                    onChange={event => {
                      setStory(
                        event.target.value.slice(0, YALDA_STORY_MAX_LENGTH)
                      );
                      invalidateInvitation();
                    }}
                  />
                  <p className="y-wheel-result-note" id={privacyId}>
                    {copy.privacy}
                  </p>
                  <button
                    type="button"
                    className="y-wheel-action"
                    onClick={prepare}
                    disabled={!url || busy}
                  >
                    {invitation ? copy.rebuild : copy.build}
                  </button>
                  </>
                  {!url && (
                    <p className="y-wheel-result-note">{copy.urlUnavailable}</p>
                  )}
                  {invitation && (
                    <div className="y-wheel-invitation" aria-busy={busy}>
                      <h3 className="font-serif">{copy.shareTitle}</h3>
                      <p className="y-wheel-invitation-text" dir="auto">
                        {invitation}
                      </p>
                      <div className="y-wheel-share-actions">
                        <button
                          type="button"
                          className="y-wheel-action"
                          onClick={() => shareInvitation("copy")}
                          disabled={busy}
                        >
                          {copy.copy}
                        </button>
                        <button
                          type="button"
                          className="y-wheel-action"
                          onClick={() => shareInvitation("native")}
                          disabled={busy}
                        >
                          {copy.native}
                        </button>
                        <a
                          className="y-wheel-action"
                          href={`https://wa.me/?text=${encodeURIComponent(invitation)}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-disabled={busy || undefined}
                          onClick={event => {
                            if (busy || pending.current !== null)
                              event.preventDefault();
                          }}
                        >
                          {copy.whatsapp}
                        </a>
                      </div>
                    </div>
                  )}
                  {manualCopy && invitation && (
                    <label className="y-wheel-label">
                      {copy.manual}
                      <textarea
                        readOnly
                        value={invitation}
                        dir="auto"
                        onFocus={event => event.currentTarget.select()}
                      />
                    </label>
                  )}
                </div>
              </div>}
            </>
          )}
          <p
            className="y-wheel-status"
            role="status"
            aria-live="polite"
            aria-atomic="true"
          >
            {liveStatus}
          </p>
        </div>
      </div>
      {(dialog === "fortune" || dialog === "intention") && (
        <YaldaExperienceDialog
          key="fortune"
          kind="fortune"
          presentation={dialog === "intention" ? "intention" : undefined}
          language={language}
          title={
            dialog === "intention" ? copy.welcomeTitle : copy.fortuneDialogTitle
          }
          description={
            dialog === "intention"
              ? copy.welcomeBody
              : copy.fortuneDialogDescription
          }
          closeLabel={
            dialog === "intention" ? copy.closeWelcome : copy.closeFortune
          }
          onClose={() => showDialog(null)}
          onReturnFocus={returnFocus}
        >
          {dialog === "intention" ? (
            <div className="y-welcome-body">
              <p className="y-welcome-note">{copy.welcomeNote}</p>
              <div className="y-welcome-actions">
                <button
                  className="y-welcome-start"
                  type="button"
                  onClick={confirmFortune}
                  disabled={busy}
                >
                  {copy.welcomeStart}
                </button>
                <button
                  className="y-wheel-action"
                  type="button"
                  onClick={() => showDialog(null)}
                >
                  {copy.welcomeLater}
                </button>
              </div>
            </div>
          ) : selected ? (
            <div
              className="y-wheel-result-card"
              ref={fortuneCardRef}
              tabIndex={-1}
              aria-label={copy.completed}
            >
              <span className="y-wheel-result-mark" aria-hidden="true">
                <Check size={18} />
              </span>
              <div>
                <HafezFortuneCard
                  key={selected.id}
                  fortune={selected}
                  language={language}
                />
                <div className="y-wheel-reward-gateway">
                  <p>{copy.rewardIntro}</p>
                  <button
                    className="y-wheel-action y-wheel-reward-continue"
                    type="button"
                    disabled={busy}
                    aria-haspopup="dialog"
                    onClick={() => showDialog("reward")}
                  >
                    <Gift size={18} aria-hidden="true" />
                    {copy.rewardContinue}
                  </button>
                  <button
                    className="y-wheel-action y-wheel-products-continue"
                    type="button"
                    onClick={() => {
                      productsFocusPending.current = true;
                      emitYaldaJourney("products_open", language);
                      showDialog(null);
                    }}
                  >
                    {yaldaSocialCopy[language].products}
                  </button>
                </div>
                <div className="y-experience-footer">
                  <button
                    className="y-wheel-action"
                    type="button"
                    disabled={busy || spinning}
                    onClick={spin}
                  >
                    <BookOpen size={18} aria-hidden="true" />
                    {copy.again}
                  </button>
                  <button
                    className="y-wheel-action"
                    type="button"
                    onClick={() => {
                      showDialog("invitation");
                    }}
                  >
                    {copy.inviteContinue}
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div
              className="y-experience-loading"
              role="status"
              aria-live="polite"
            >
              <BookOpen size={42} strokeWidth={1.2} aria-hidden="true" />
              <p>{spinning ? copy.spinning : copy.unavailable}</p>
              {!spinning && (
                <button className="y-wheel-action" type="button" onClick={spin}>
                  {copy.spin}
                </button>
              )}
            </div>
          )}
        </YaldaExperienceDialog>
      )}
      {dialog === "invitation" && selected && placement === "hero" && (
        <YaldaExperienceDialog
          key="invitation"
          kind="invitation"
          language={language}
          title={invitation ? copy.shareTitle : copy.inviteContinue}
          description={invitation ? copy.privacy : copy.question}
          closeLabel={copy.closeFortune}
          onClose={() => showDialog(null)}
          onReturnFocus={returnFocus}
        >
          <div className="y-wheel-result-card y-wheel-invite-card y-wheel-invite-dialog-card">
            {invitation ? (
              <>
                <p className="y-wheel-invitation-text" dir="auto">{invitation}</p>
                <p className="y-wheel-result-note" role="status" aria-live="polite">{status}</p>
                <div className="y-wheel-share-actions">
                  <button type="button" className="y-wheel-action" onClick={() => shareInvitation("copy")} disabled={busy}>{copy.copy}</button>
                  <button type="button" className="y-wheel-action" onClick={() => shareInvitation("native")} disabled={busy}>{copy.native}</button>
                  <a className="y-wheel-action" href={`https://wa.me/?text=${encodeURIComponent(invitation)}`} target="_blank" rel="noopener noreferrer" aria-disabled={busy || undefined} onClick={event => { if (busy || pending.current !== null) event.preventDefault(); }}>{copy.whatsapp}</a>
                </div>
                {manualCopy && (
                  <label className="y-wheel-label">
                    {copy.manual}
                    <textarea readOnly value={invitation} dir="auto" onFocus={event => event.currentTarget.select()} />
                  </label>
                )}
              </>
            ) : (
              <>
                <label className="y-wheel-label" htmlFor={`${storyId}-dialog`}>
                  {copy.question}
                </label>
                <textarea
                  id={`${storyId}-dialog`}
                  maxLength={YALDA_STORY_MAX_LENGTH}
                  value={story}
                  aria-describedby={`${privacyId}-dialog`}
                  onChange={event => {
                    setStory(event.target.value.slice(0, YALDA_STORY_MAX_LENGTH));
                    invalidateInvitation();
                  }}
                />
                <p className="y-wheel-result-note" id={`${privacyId}-dialog`}>
                  {copy.privacy}
                </p>
                <button type="button" className="y-wheel-action" onClick={prepare} disabled={!url || busy}>
                  {copy.build}
                </button>
              </>
            )}
          </div>
        </YaldaExperienceDialog>
      )}
      {dialog === "reward" && (
        <YaldaExperienceDialog
          key="reward"
          kind="reward"
          presentation={rewardDelivery ? undefined : "delivery"}
          language={language}
          title={
            rewardDelivery
              ? copy.rewardDialogTitle
              : yaldaEmailCopy[language].dialogTitle
          }
          description={
            rewardDelivery
              ? copy.rewardDialogDescription
              : yaldaEmailCopy[language].dialogDescription
          }
          closeLabel={copy.closeReward}
          onClose={() => showDialog(null)}
          onReturnFocus={returnFocus}
        >
          {rewardDelivery ? (
            <YaldaRewardWheel
              language={language}
              focusResult
              fortune={selected || undefined}
              deliveryPreference={rewardDelivery}
              onExploreProducts={() => {
                productsFocusPending.current = true;
                showDialog(null);
              }}
            />
          ) : (
            <YaldaEmailForm
              language={language}
              onContinue={setRewardDelivery}
            />
          )}
        </YaldaExperienceDialog>
      )}
    </section>
  );
}
