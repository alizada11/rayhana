import React, { useLayoutEffect, useRef } from "react";
import { BookOpen, Mail, X } from "lucide-react";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import type { Language } from "@/blackfriday/redesign/data/yalda-wheel/catalog";

type YaldaExperienceDialogProps = {
  kind: "fortune" | "invitation" | "reward";
  presentation?: "intention" | "delivery";
  language: Language;
  title: string;
  description: string;
  closeLabel: string;
  onClose: () => void;
  onReturnFocus: () => void;
  children: React.ReactNode;
};

/** Render only the active stage. A handoff unmounts the old modal before mounting the next. */
export default function YaldaExperienceDialog({
  kind,
  presentation,
  language,
  title,
  description,
  closeLabel,
  onClose,
  onReturnFocus,
  children,
}: YaldaExperienceDialogProps) {
  const titleRef = useRef<HTMLHeadingElement | null>(null);
  const bodyRef = useRef<HTMLDivElement | null>(null);
  useLayoutEffect(() => {
    if (kind !== "reward" && kind !== "invitation") return;
    if (bodyRef.current) bodyRef.current.scrollTop = 0;
    titleRef.current?.focus({ preventScroll: true });
  }, [kind, presentation]);
  return (
    <Dialog
      open
      onOpenChange={open => {
        if (!open) onClose();
      }}
    >
      <DialogContent
        className={`yalda-campaign y-experience-dialog y-experience-dialog--${kind}${presentation ? ` y-experience-dialog--${presentation}` : ""}`}
        data-yalda-dialog={kind}
        dir={language === "en" ? "ltr" : "rtl"}
        lang={language === "fa" ? "fa-AF" : language === "ps" ? "ps-AF" : "en"}
        showCloseButton={false}
        onOpenAutoFocus={event => {
          event.preventDefault();
          titleRef.current?.focus({ preventScroll: true });
        }}
        onFocusOutside={event => {
          // Restored cards can focus before Radix records its initial focus history.
          // Keep an explicit in-dialog fallback for that first outside focus attempt.
          event.preventDefault();
          titleRef.current?.focus({ preventScroll: true });
        }}
        onCloseAutoFocus={event => {
          event.preventDefault();
          onReturnFocus();
        }}
      >
        <header className="y-experience-header">
          <div>
            {presentation === "intention" && (
              <span className="y-intention-mark" aria-hidden="true">
                <BookOpen size={30} strokeWidth={1.4} />
              </span>
            )}
            {presentation === "delivery" && (
              <span className="y-delivery-mark" aria-hidden="true">
                <Mail size={28} strokeWidth={1.4} />
              </span>
            )}
            <DialogTitle
              ref={titleRef}
              tabIndex={-1}
              className="y-experience-title"
            >
              {title}
            </DialogTitle>
            <DialogDescription
              className={description ? "y-experience-description" : "sr-only"}
            >
              {description || title}
            </DialogDescription>
          </div>
          <DialogClose asChild>
            <button className="y-experience-close" type="button">
              <X size={19} aria-hidden="true" />
              <span>{closeLabel}</span>
            </button>
          </DialogClose>
        </header>
        <div className="y-experience-body" ref={bodyRef}>
          {children}
        </div>
      </DialogContent>
    </Dialog>
  );
}
