import React, { useEffect, useId, useRef, useState } from "react";
import type { Language } from "@/blackfriday/redesign/data/yalda-wheel/catalog";
import type { HafezFortune } from "@/blackfriday/redesign/data/yalda-wheel/hafezFortunes";
import {
  emitYaldaJourney,
  type YaldaJourneyChannel,
} from "@/blackfriday/redesign/data/yalda-wheel/yaldaJourney";
import {
  buildYaldaSocial,
  createYaldaStoryPng,
  shareYaldaStory,
  yaldaSocialCopy,
} from "@/blackfriday/redesign/data/yalda-wheel/yaldaSocial";

type Card = {
  file: File;
  preview: string;
  language: Language;
  fortuneId: string;
};
export default function YaldaSharePanel({
  fortune,
  language,
  onExploreProducts,
  hideProductsAction = false,
}: {
  fortune: HafezFortune;
  language: Language;
  onExploreProducts?: () => void;
  hideProductsAction?: boolean;
}) {
  const copy = yaldaSocialCopy[language];
  const id = useId();
  const [social, setSocial] =
    useState<ReturnType<typeof buildYaldaSocial>>(null);
  const [card, setCard] = useState<Card | null>(null);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState("");
  const [manual, setManual] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);
  const revision = useRef(0);
  const locked = useRef(false);
  const mounted = useRef(false);
  const currentCard =
    card?.language === language && card.fortuneId === fortune.id ? card : null;

  useEffect(() => {
    mounted.current = true;
    revision.current++;
    setCard(null);
    setStatus("");
    setManual(false);
    setSocial(
      typeof window === "undefined"
        ? null
        : buildYaldaSocial(window.location.origin, language, fortune)
    );
    return () => {
      mounted.current = false;
      revision.current++;
    };
  }, [fortune.id, language]);
  useEffect(
    () => () => {
      if (card) URL.revokeObjectURL(card.preview);
    },
    [card]
  );

  async function createCard() {
    if (!social || locked.current) return;
    locked.current = true;
    setBusy(true);
    setStatus("");
    const request = revision.current;
    try {
      const file = await createYaldaStoryPng(
        fortune,
        language,
        window.location.origin
      );
      if (!mounted.current || request !== revision.current) return;
      const preview = URL.createObjectURL(file);
      setCard({ file, preview, language, fortuneId: fortune.id });
      setStatus(copy.ready);
      emitYaldaJourney("story_card_ready", language);
      setManual(false);
    } catch {
      if (mounted.current && request === revision.current) {
        setStatus(copy.createFailed);
        setManual(true);
      }
    } finally {
      locked.current = false;
      if (mounted.current) setBusy(false);
    }
  }
  async function nativeShare() {
    if (!currentCard || !social || locked.current) return;
    if (typeof navigator.share !== "function") {
      setShareOpen(open => !open);
      setStatus(copy.unsupported);
      return;
    }
    locked.current = true;
    setBusy(true);
    const request = revision.current;
    emitYaldaJourney("share_start", language, "native");
    // shareYaldaStory invokes navigator.share immediately, using the precomputed File.
    const outcome = await shareYaldaStory(currentCard.file, social.text);
    if (mounted.current && request === revision.current) {
      setStatus(copy[outcome]);
      setManual(false);
      if (outcome !== "handedOff") setShareOpen(true);
    }
    locked.current = false;
    if (mounted.current) setBusy(false);
  }
  async function copyLink() {
    if (!social || locked.current) return;
    locked.current = true;
    setBusy(true);
    const request = revision.current;
    try {
      if (!navigator.clipboard?.writeText)
        throw new Error("Clipboard unavailable");
      await navigator.clipboard.writeText(social.url);
      if (mounted.current && request === revision.current) {
        setStatus(copy.copied);
        emitYaldaJourney("share_start", language, "copy");
        setManual(false);
        setShareOpen(false);
      }
    } catch {
      if (mounted.current && request === revision.current) {
        setStatus(copy.copyFailed);
        setManual(true);
      }
    } finally {
      locked.current = false;
      if (mounted.current) setBusy(false);
    }
  }
  const disclosure = `${id}-disclosure`;
  function preventWhileBusy(
    event: React.MouseEvent<HTMLAnchorElement>,
    channel: YaldaJourneyChannel
  ) {
    if (locked.current) event.preventDefault();
    else emitYaldaJourney("share_start", language, channel);
  }
  return (
    <section
      className="y-social-panel"
      dir={language === "en" ? "ltr" : "rtl"}
      lang={language === "fa" ? "fa-AF" : language === "ps" ? "ps-AF" : "en"}
      aria-labelledby={`${id}-title`}
    >
      <h3 className="y-social-title font-serif" id={`${id}-title`}>
        {copy.title}
      </h3>
      <p className="y-social-intro">{copy.intro}</p>
      <div className="y-social-actions">
        {social ? (
          <a
            className="y-social-primary"
            href={social.whatsapp}
            target="_blank"
            rel="noopener noreferrer"
            aria-describedby={disclosure}
            aria-disabled={busy || undefined}
            onClick={event => preventWhileBusy(event, "whatsapp")}
          >
            {copy.whatsapp}
          </a>
        ) : (
          <button className="y-social-primary" type="button" disabled>
            {copy.whatsapp}
          </button>
        )}
        <button
          className="y-social-secondary"
          type="button"
          onClick={createCard}
          disabled={!social || busy}
          aria-busy={busy}
          aria-describedby={disclosure}
        >
          {busy && !currentCard ? copy.creating : copy.create}
        </button>
      </div>
      <div id={disclosure} className="y-social-note">
        <p>{copy.chooser}</p>
      </div>
      {!social && <p className="y-social-note">{copy.unavailable}</p>}
      {currentCard && (
        <figure className="y-social-preview">
          <img
            src={currentCard.preview}
            width={1080}
            height={1920}
            alt={copy.preview}
          />
          <figcaption>{copy.original}</figcaption>
          <div className="y-social-preview-actions">
            <a
              className="y-social-secondary"
              href={currentCard.preview}
              download={currentCard.file.name}
            >
              {copy.save}
            </a>
            <button
              className="y-social-secondary"
              type="button"
              onClick={nativeShare}
              disabled={busy}
              aria-describedby={disclosure}
            >
              {copy.share}
            </button>
            {shareOpen && social && (
              <div className="y-social-share-menu" role="group" aria-label={copy.other}>
                <a href={social.whatsapp} target="_blank" rel="noopener noreferrer" onClick={event => preventWhileBusy(event, "whatsapp")}>
                  {copy.whatsapp}
                </a>
                <a href={social.telegram} target="_blank" rel="noopener noreferrer" onClick={event => preventWhileBusy(event, "telegram")}>
                  {copy.telegram}
                </a>
                <button type="button" onClick={copyLink} disabled={busy}>
                  {copy.copy}
                </button>
              </div>
            )}
          </div>
        </figure>
      )}
      <details className="y-social-options">
        <summary>{copy.other}</summary>
        <p className="y-social-note">{copy.ownFortune}</p>
        <div className="y-social-actions">
          {social && (
            <a
              className="y-social-link"
              href={social.telegram}
              target="_blank"
              rel="noopener noreferrer"
              aria-disabled={busy || undefined}
              onClick={event => preventWhileBusy(event, "telegram")}
              aria-describedby={disclosure}
            >
              {copy.telegram}
            </a>
          )}
          <button
            className="y-social-link"
            type="button"
            onClick={copyLink}
            disabled={!social || busy}
          >
            {copy.copy}
          </button>
        </div>
      </details>
      {!hideProductsAction && (
        <a
          className="y-social-link y-social-products"
          href="#yalda-stores"
          onClick={event => {
            if (onExploreProducts) {
              event.preventDefault();
              onExploreProducts();
            }
          }}
        >
          {copy.products}
        </a>
      )}
      <p
        className="y-social-status"
        role="status"
        aria-live="polite"
        aria-atomic="true"
      >
        {status}
      </p>
      {manual && social && (
        <label className="y-social-manual">
          {copy.manual}
          <textarea
            readOnly
            value={social.url}
            dir="ltr"
            onFocus={event => event.currentTarget.select()}
          />
        </label>
      )}
    </section>
  );
}
