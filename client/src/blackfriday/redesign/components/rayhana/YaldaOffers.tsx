import React from "react";
import type { Language } from "@/blackfriday/redesign/data/catalog";
import { media } from "@/blackfriday/redesign/data/catalog";
import { yaldaCampaignCopy } from "@/blackfriday/redesign/data/yaldaCampaign";

export default function YaldaOffers({ language }: { language: Language }) {
  const copy = yaldaCampaignCopy[language];
  const products = [
    {
      name: copy.offerPot,
      image: media.offerPots[1].src,
      alt: copy.offerPot,
      className: "pot",
    },
    {
      name: copy.offerMandoline,
      image: media.mandolineHero,
      alt: copy.offerMandoline,
      className: "mandoline",
    },
  ];

  return (
    <section className="yalda-offers section-shell" aria-label={copy.offerNote} dir={language === "en" ? "ltr" : "rtl"}>
      <div className="yalda-offers-heading">
        <p className="eyebrow">{copy.campaign}</p>
        <p>{copy.offerDuration}</p>
      </div>
      <div className="yalda-offers-grid">
        {products.map(product => (
          <article className={`yalda-offer-card yalda-offer-${product.className}`} key={product.className}>
            <img src={product.image} alt={product.alt} loading="lazy" decoding="async" />
            <div className="yalda-offer-copy">
              <h2 className="font-serif">{product.name}</h2>
              <strong>{copy.offerDiscount}</strong>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
