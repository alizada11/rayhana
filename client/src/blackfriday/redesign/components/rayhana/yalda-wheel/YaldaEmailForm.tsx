import React, { useEffect, useId, useRef, useState } from "react";
import { Mail, Monitor } from "lucide-react";
import type { Language } from "@/blackfriday/redesign/data/yalda-wheel/catalog";
import {
  isValidYaldaEmail,
  yaldaEmailCopy,
  type YaldaEmailPreference,
} from "@/blackfriday/redesign/data/yalda-wheel/yaldaEmail";

type YaldaEmailFormProps = {
  language: Language;
  onContinue: (preference: YaldaEmailPreference) => void;
};

/** Preview choice only. The callback receives a preference, never a delivery claim. */
export default function YaldaEmailForm({
  language,
  onContinue,
}: YaldaEmailFormProps) {
  const copy = yaldaEmailCopy[language];
  const id = useId();
  const [emailChoice, setEmailChoice] = useState(false);
  const [email, setEmail] = useState("");
  const [marketingConsent, setMarketingConsent] = useState(false);
  const [invalid, setInvalid] = useState(false);
  const emailInput = useRef<HTMLInputElement>(null);
  const emailButton = useRef<HTMLButtonElement>(null);
  const pendingFocus = useRef<"email" | "choice" | null>(null);

  useEffect(() => {
    // Focus follows an explicit choice/back action, never page entry.
    if (pendingFocus.current === "email") {
      emailInput.current?.focus({ preventScroll: true });
    } else if (pendingFocus.current === "choice") {
      emailButton.current?.focus({ preventScroll: true });
    }
    pendingFocus.current = null;
  }, [emailChoice]);

  return (
    <section
      className="y-email-choice"
      data-email-delivery="unavailable"
      aria-labelledby={`${id}-title`}
      lang={language === "fa" ? "fa-AF" : language === "ps" ? "ps-AF" : "en"}
      dir={language === "en" ? "ltr" : "rtl"}
    >
      <h3 id={`${id}-title`} className="font-serif">{copy.title}</h3>
      <p className="y-email-choice__intro">{copy.intro}</p>
      <p className="y-email-choice__unavailable" id={`${id}-unavailable`}>
        {copy.unavailable}
      </p>
      {!emailChoice ? (
        <div className="y-email-choice__actions">
          <button
            ref={emailButton}
            type="button"
            className="y-email-choice__primary"
            aria-describedby={`${id}-unavailable`}
            onClick={() => {
              pendingFocus.current = "email";
              setEmailChoice(true);
            }}
          >
            <Mail size={18} aria-hidden="true" />
            {copy.chooseEmail}
          </button>
          <button
            type="button"
            className="y-email-choice__secondary"
            onClick={() => onContinue({ mode: "screen" })}
          >
            <Monitor size={18} aria-hidden="true" />
            {copy.skip}
          </button>
        </div>
      ) : (
        <form
          className="y-email-choice__form"
          noValidate
          onSubmit={event => {
            event.preventDefault();
            // Recheck here for Enter and scripted submits, not just button clicks.
            if (!isValidYaldaEmail(email)) {
              setInvalid(true);
              emailInput.current?.focus({ preventScroll: true });
              return;
            }
            onContinue({
              mode: "email",
              email: email.trim(),
              marketingConsent,
              requestId: crypto.randomUUID(),
            });
          }}
        >
          <label className="y-email-choice__label" htmlFor={`${id}-email`}>
            {copy.label}
          </label>
          <input
            ref={emailInput}
            id={`${id}-email`}
            className="y-email-choice__input"
            type="email"
            inputMode="email"
            autoComplete="email"
            maxLength={254}
            required
            value={email}
            placeholder={copy.placeholder}
            dir="ltr"
            aria-invalid={invalid}
            aria-describedby={`${id}-optional ${id}-unavailable${invalid ? ` ${id}-error` : ""}`}
            onChange={event => {
              setEmail(event.target.value);
              setInvalid(false);
            }}
          />
          <p className="y-email-choice__note" id={`${id}-optional`}>
            {copy.optional}
          </p>
          {invalid && (
            <p
              className="y-email-choice__error"
              id={`${id}-error`}
              role="alert"
            >
              {copy.invalidEmail}
            </p>
          )}
          <label
            className="y-email-choice__consent"
            htmlFor={`${id}-marketing`}
          >
            <input
              id={`${id}-marketing`}
              type="checkbox"
              checked={marketingConsent}
              aria-describedby={`${id}-separate`}
              onChange={event => setMarketingConsent(event.target.checked)}
            />
            <span>{copy.marketing}</span>
          </label>
          <p className="y-email-choice__note" id={`${id}-separate`}>
            {copy.separate}
          </p>
          <div className="y-email-choice__actions">
            <button className="y-email-choice__primary" type="submit">
              {copy.submit}
            </button>
            <button
              className="y-email-choice__secondary"
              type="button"
              onClick={() => onContinue({ mode: "screen" })}
            >
              {copy.skip}
            </button>
            <button
              className="y-email-choice__back"
              type="button"
              onClick={() => {
                pendingFocus.current = "choice";
                setEmailChoice(false);
                setEmail("");
                setMarketingConsent(false);
                setInvalid(false);
              }}
            >
              {copy.back}
            </button>
          </div>
        </form>
      )}
      <details className="y-email-choice__privacy">
        <summary>{copy.privacyTitle}</summary>
        <p>{copy.privacy}</p>
      </details>
    </section>
  );
}
