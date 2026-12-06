import React from "react";
import { ArrowLeft, ArrowRight, MessageCircle, Play, ShieldCheck } from "lucide-react";
import type { Language } from "@/blackfriday/redesign/data/catalog";
import type { Copy } from "./BuyingDialog";
import { media, translatedAlt, type ProductId } from "@/blackfriday/redesign/data/catalog";
import { getDirectActionLabel, getYaldaDirectStoreUrl, type DirectMarketId } from "@/blackfriday/redesign/data/directStores";
import { rayhanaSupportWhatsAppUrl } from "@/blackfriday/redesign/data/refinedCampaign";
import { yaldaCampaignCopy, yaldaAssets } from "@/blackfriday/redesign/data/yaldaCampaign";

export default function YaldaHero({
  language,
  copy,
  directMarket,
  onChooseStores,
  onSelectProduct,
}: {
  language: Language;
  copy: Copy;
  market: string;
  directMarket: DirectMarketId | "";
  onChooseStores: (product: ProductId) => void;
  onSelectProduct: (product: ProductId) => void;
}) {
  const y = yaldaCampaignCopy[language];
  const rtl = language !== "en";
  const Arrow = rtl ? ArrowLeft : ArrowRight;
  const potUrl = getYaldaDirectStoreUrl("pot", directMarket);

  return (
    <section className="y-hero" dir={rtl ? "rtl" : "ltr"} aria-labelledby="yalda-hero-title">
      <div className={`y-hero-inner section-shell${rtl ? " is-rtl" : " is-ltr"}`}>
        <figure className="y-hero-scene">
          <div className="y-hero-backdrop" aria-hidden="true" style={{ backgroundImage: `url(${JSON.stringify(yaldaAssets.hero)})` }} />
          <img className="y-hero-product" src={media.potHero} alt={translatedAlt[language].pot} fetchPriority="high" decoding="async" />
          <figcaption className="y-hero-caption">
            <a className="y-hero-film" href="#pot-cooking-demo"><span><Play size={14} fill="currentColor" aria-hidden="true" /></span>{y.cooking}</a>
            <p>{y.caption}</p>
          </figcaption>
        </figure>
        <div className="y-hero-copy">
          <p className="y-hero-kicker">{y.campaign}</p>
          <h1 className="y-hero-title font-serif" id="yalda-hero-title">
            <span>{y.line1}</span><em>{y.line2}</em>
          </h1>
          <p className="y-hero-intro">{y.intro}</p>
          <div className="y-hero-actions">
            <a className="button primary" href={potUrl || "#yalda-stores"} target={potUrl ? "_blank" : undefined} rel={potUrl ? "noopener noreferrer" : undefined} onClick={() => potUrl ? onSelectProduct("pot") : onChooseStores("pot")}>
              {getDirectActionLabel(language, "pot", directMarket, "yalda")}<Arrow size={19} aria-hidden="true" />
            </a>
            <a className="button outline" href="#mandoline">{copy.exploreMandoline}<Arrow size={18} aria-hidden="true" /></a>
          </div>
          <div className="y-hero-trust">
            <a href="#reviews"><ShieldCheck size={16} aria-hidden="true" />{y.reviews}</a>
            <a href={rayhanaSupportWhatsAppUrl} target="_blank" rel="noopener noreferrer"><MessageCircle size={16} aria-hidden="true" />{y.support}</a>
          </div>
        </div>
      </div>
    </section>
  );
}
