import nodemailer from "nodemailer";
import { ENV } from "../config/env";

const transporter = nodemailer.createTransport({
  host: ENV.SMTP_HOST || "smtp.gmail.com",
  port: ENV.SMTP_PORT ? Number(ENV.SMTP_PORT) : 587,
  secure: ENV.SMTP_PORT === "465",
  auth:
    ENV.SMTP_USER && ENV.SMTP_PASS
      ? { user: ENV.SMTP_USER, pass: ENV.SMTP_PASS }
      : undefined,
});

export const sendContactEmail = async ({
  to,
  from,
  subject,
  html,
}: {
  to: string;
  from: string;
  subject: string;
  html: string;
}) => {
  if (!to) return;
  await transporter.sendMail({ from, to, subject, html });
};

const yaldaCouponScope: Record<string, Record<"en" | "fa" | "ps", string>> = {
  both5: {
    en: "5% off one Rayhana Qabili pot and one mandoline",
    fa: "۵٪ تخفیف برای خرید یک دیگ قابلی و یک ماندولین ریحانه",
    ps: "د ریحانې قابلي دیګ او ماندولین په ګډه پېرلو ۵٪ تخفیف",
  },
  both10: {
    en: "10% off one Rayhana Qabili pot and one mandoline",
    fa: "۱۰٪ تخفیف برای خرید یک دیگ قابلی و یک ماندولین ریحانه",
    ps: "د ریحانې قابلي دیګ او ماندولین په ګډه پېرلو ۱۰٪ تخفیف",
  },
  pot5: {
    en: "5% off one Rayhana Qabili pot",
    fa: "۵٪ تخفیف برای یک دیگ قابلی ریحانه",
    ps: "پر یوه ریحانه قابلي دیګ ۵٪ تخفیف",
  },
  mandoline5: {
    en: "5% off one Rayhana mandoline",
    fa: "۵٪ تخفیف برای یک ماندولین ریحانه",
    ps: "پر یوه ریحانه ماندولین ۵٪ تخفیف",
  },
  pot10: {
    en: "10% off one Rayhana Qabili pot",
    fa: "۱۰٪ تخفیف برای یک دیگ قابلی ریحانه",
    ps: "پر یوه ریحانه قابلي دیګ ۱۰٪ تخفیف",
  },
  mandoline10: {
    en: "10% off one Rayhana mandoline",
    fa: "۱۰٪ تخفیف برای یک ماندولین ریحانه",
    ps: "پر یوه ریحانه ماندولین ۱۰٪ تخفیف",
  },
  single15: {
    en: "15% off one pot OR one mandoline; one item only",
    fa: "۱۵٪ تخفیف برای یک دیگ یا یک ماندولین؛ فقط یک محصول",
    ps: "پر یوه دیګ یا یوه ماندولین ۱۵٪ تخفیف؛ یوازې یو توکی",
  },
  pot15: {
    en: "15% off one Rayhana Qabili pot",
    fa: "۱۵٪ تخفیف برای یک دیگ قابلی ریحانه",
    ps: "پر یوه ریحانه قابلي دیګ ۱۵٪ تخفیف",
  },
  combo15: {
    en: "15% off a combo of one pot AND one mandoline",
    fa: "۱۵٪ تخفیف برای بستهٔ یک دیگ و یک ماندولین",
    ps: "د یوه دیګ او یوې ماندولین پر ګډه بسته ۱۵٪ تخفیف",
  },
  mandolineGift: {
    en: "A Rayhana mandoline as a gift",
    fa: "یک ماندولین ریحانه هدیه بگیرید",
    ps: "یوه ریحانه ماندولین ډالۍ واخلئ",
  },
  pot5Extra: {
    en: "5% off one Rayhana Qabili pot",
    fa: "۵٪ تخفیف برای یک دیگ قابلی ریحانه",
    ps: "پر یوه ریحانه قابلي دیګ ۵٪ تخفیف",
  },
};

const yaldaMarketplace: Record<"en" | "fa" | "ps", Record<string, string>> = {
  en: {
    AMAZON: "Amazon",
    SHOPINO24: "Shopino24",
  },
  fa: {
    AMAZON: "آمازون",
    SHOPINO24: "Shopino24",
  },
  ps: {
    AMAZON: "امازون",
    SHOPINO24: "Shopino24",
  },
};

const yaldaAmazonMarketTimeZones: Record<string, string> = {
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

const yaldaWallTimeInstant = (value: string, timeZone: string): Date => {
  const [year, month, day, hour, minute, second] = value.split(/[-T:]/).map(Number);
  const wallTime = Date.UTC(year, month - 1, day, hour, minute, second);
  let instant = wallTime;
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
    const representedAsUtc = Date.UTC(
      Number(parts.year),
      Number(parts.month) - 1,
      Number(parts.day),
      Number(parts.hour),
      Number(parts.minute),
      Number(parts.second)
    );
    const difference = wallTime - representedAsUtc;
    if (difference === 0) return new Date(instant);
    instant += difference;
  }
  throw new Error("Could not resolve the Yalda coupon timezone");
};

const yaldaCampaignValidityWindow = (
  marketplace: string,
  market: string,
  language: "en" | "fa" | "ps"
) => {
  const timeZone = marketplace === "SHOPINO24"
    ? "Asia/Kabul"
    : yaldaAmazonMarketTimeZones[market] || yaldaAmazonMarketTimeZones.US;
  const start = yaldaWallTimeInstant("2026-12-21T00:00:00", timeZone);
  const end = yaldaWallTimeInstant("2026-12-23T00:00:00", timeZone);
  end.setUTCSeconds(end.getUTCSeconds() - 1);
  const locale = language === "fa"
    ? "fa-AF-u-ca-gregory"
    : language === "ps"
      ? "ps-AF-u-ca-gregory"
      : "en-US";
  const formatter = new Intl.DateTimeFormat(locale, {
    calendar: "gregory",
    timeZone,
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
    second: "2-digit",
  });
  return { start: formatter.format(start), end: formatter.format(end) };
};

const emailEscape = (value: string) =>
  value.replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  })[char]!);

export const isCampaignEmailConfigured = () =>
  Boolean(
    ENV.SMTP_USER &&
      ENV.SMTP_PASS &&
      (ENV.SMTP_FROM_EMAIL || ENV.SMTP_USER)
  );

export const sendYaldaWheelResultEmail = async ({
  to,
  code,
  rewardKind,
  marketplace,
  market,
  percentOff,
  language,
}: {
  to: string;
  code: string | null;
  rewardKind: string;
  marketplace: string;
  market: string;
  percentOff: number;
  language: "en" | "fa" | "ps";
}) => {
  const isGift = rewardKind === "mandolineGift";
  const scope = yaldaCouponScope[rewardKind]?.[language];
  const marketName = yaldaMarketplace[language][marketplace];
  if (!scope || !marketName) throw new Error("Unsupported Yalda coupon details");
  if (!isGift && !code) throw new Error("A coupon code is required for this reward");
  if (!isCampaignEmailConfigured())
    throw new Error("Campaign email is not configured");
  const rtl = language !== "en";
  const align = rtl ? "right" : "left";
  const title = isGift
    ? language === "fa"
      ? "هدیهٔ ماندولین یلدای ریحانه"
      : language === "ps"
        ? "د ریحانې د یلدا د ماندولین ډالۍ"
        : "Your Rayhana Yalda mandoline gift"
    : language === "fa"
      ? "کوپن تخفیف یلدای ریحانه"
      : language === "ps"
        ? "د ریحانې د یلدا تخفیف کوپن"
        : "Your Rayhana Yalda coupon";
  const giftInstructions =
    language === "fa"
      ? "برای دریافت هدیه، از نتیجهٔ چرخ یلدا اسکرین‌شات بگیرید و آن را از طریق واتساپ یا ایمیل برای ریحانه بفرستید. اسکرین‌شات را خودتان پیش از ارسال پیوست کنید."
      : language === "ps"
        ? "د ډالۍ د ترلاسه کولو لپاره د یلدا د څرخ له پایلې سکرین‌شاټ واخلئ او د واټس‌اپ یا برېښنالیک له لارې یې ریحانې ته ولېږئ. تر لېږلو مخکې سکرین‌شاټ پخپله ورسره ضمیمه کړئ."
        : "To claim your gift, take a screenshot of your Yalda wheel result and send it to Rayhana on WhatsApp or by email. Please attach the screenshot yourself before sending.";
  const whatsappUrl = "https://wa.me/8618480366600";
  const supportEmail = "info@rayhana.com";
  const whatsappLabel =
    language === "fa" ? "ارسال پیام در واتساپ" : language === "ps" ? "په واټس‌اپ پیغام ولېږئ" : "Message Rayhana on WhatsApp";
  const conditions =
    language === "fa"
      ? "این کُد را در فروشگاه درج‌شده استفاده کنید. شرایط و واجدبودن محصول را در همان فروشگاه بررسی کنید."
      : language === "ps"
        ? "دا کوډ په ټاکلي پلورنځي کې وکاروئ. د محصول شرایط او وړتیا په هماغه پلورنځي کې وګورئ."
        : "Use this code on the listed marketplace. Check product eligibility and terms at that store.";
  const resultLabel =
    language === "fa" ? "پیشنهاد شما" : language === "ps" ? "ستا وړاندیز" : "Your offer";
  const marketLabel =
    language === "fa" ? "قابل استفاده در" : language === "ps" ? "د کارولو ځای" : "Use at";
  const couponLabel =
    language === "fa" ? "کُد تخفیف" : language === "ps" ? "د تخفیف کوډ" : "Coupon code";
  const storePrompt =
    language === "fa"
      ? "برای انتخاب فروشگاه، روی پیوند زیر کلیک کنید و فروشگاه دلخواه‌تان را در صفحهٔ یلدا انتخاب کنید."
      : language === "ps"
        ? "د پلورنځي د ټاکلو لپاره لاندې لینک کېکاږئ او د یلدا په پاڼه کې خپل پلورنځی وټاکئ."
        : "To choose a store, click the link below and select your preferred store on the Yalda page.";
  const storeLinkLabel =
    language === "fa"
      ? "انتخاب فروشگاه"
      : language === "ps"
        ? "پلورنځی وټاکئ"
        : "Choose a store";
  const frontendBase = ENV.FRONTEND_URL || "http://localhost:3000";
  const storeUrl = new URL(`/${language}/yalda`, frontendBase);
  storeUrl.hash = "yalda-stores";
  const discount = percentOff > 0 ? `${percentOff}%` : "";
  const campaignValidity = yaldaCampaignValidityWindow(
    marketplace,
    market,
    language
  );
  const validFromLabel = language === "fa"
    ? "اعتبار از"
    : language === "ps"
      ? "اعتبار له"
      : "Valid from";
  const validUntilLabel = language === "fa"
    ? "اعتبار تا"
    : language === "ps"
      ? "اعتبار تر"
      : "Valid until";
  const validityText = `${validFromLabel}: ${campaignValidity.start}\n${validUntilLabel}: ${campaignValidity.end}`;
  const validityHtml = `<p style="margin:16px 0;padding:12px 14px;border:1px solid #e7d3b8;border-radius:10px;background:#fffaf3;text-align:${align};font-size:13px;line-height:1.9;color:#49352d">${emailEscape(validFromLabel)}: ${emailEscape(campaignValidity.start)}<br>${emailEscape(validUntilLabel)}: ${emailEscape(campaignValidity.end)}</p>`;
  const plainText = isGift
    ? `${title}\n${resultLabel}: ${scope}\n${marketLabel}: ${marketName}\n${validityText}\n\n${giftInstructions}\nWhatsApp: ${whatsappUrl}\nEmail: ${supportEmail}`
    : `${title}\n${resultLabel}: ${scope}${discount ? `\n${discount}` : ""}\n${marketLabel}: ${marketName}\n${couponLabel}: ${code}\n${validityText}\n\n${conditions}\n\n${storePrompt}\n${storeUrl.toString()}`;
  const contentHtml = isGift
    ? `${validityHtml}<p style="margin:18px 0 24px;padding:14px 16px;border-inline-start:3px solid #c9a45c;background:#fbf6ed;text-align:${align};font-size:14px;line-height:1.8;color:#725d53">${emailEscape(giftInstructions)}</p>
       <table role="presentation" cellspacing="0" cellpadding="0" border="0" align="center"><tr><td bgcolor="#8f1538" style="border-radius:999px;text-align:center">
         <a href="${emailEscape(whatsappUrl)}" style="display:inline-block;padding:14px 26px;border:1px solid #8f1538;border-radius:999px;color:#fff8ee;text-decoration:none;font-size:15px;font-weight:bold">${emailEscape(whatsappLabel)}</a>
       </td></tr></table>
       <p style="margin:18px 0 0;text-align:${align};font-size:14px;line-height:1.8;color:#49352d"><a href="mailto:${emailEscape(supportEmail)}" style="color:#8f1538">${emailEscape(supportEmail)}</a></p>`
    : `<table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" bgcolor="#f7efe3" style="border:1px solid #e7d3b8;border-radius:14px">
         <tr><td style="padding:20px;text-align:${align}">
           <div style="font-size:12px;line-height:1.5;color:#725d53">${emailEscape(resultLabel)} · ${emailEscape(marketName)}</div>
           ${discount ? `<div dir="ltr" style="margin-top:7px;font-size:20px;font-weight:bold;color:#8f1538">${emailEscape(discount)}</div>` : ""}
           <div style="margin-top:18px;font-size:12px;color:#725d53">${emailEscape(couponLabel)}</div>
           <div dir="ltr" style="margin-top:8px;padding:15px 12px;border:1px dashed #b88d55;border-radius:9px;background:#fffaf3;text-align:center;font-family:Consolas,'Courier New',monospace;font-size:24px;line-height:1.35;letter-spacing:1.5px;font-weight:bold;color:#351c18;overflow-wrap:anywhere">${emailEscape(code!)}</div>
         </td></tr>
       </table>
       ${validityHtml}
       <p style="margin:18px 0 24px;padding:14px 16px;border-inline-start:3px solid #c9a45c;background:#fbf6ed;text-align:${align};font-size:13px;line-height:1.8;color:#725d53">${emailEscape(conditions)}</p>
       <p style="margin:0 0 16px;text-align:${align};font-size:14px;line-height:1.8;color:#49352d">${emailEscape(storePrompt)}</p>
       <table role="presentation" cellspacing="0" cellpadding="0" border="0" align="center"><tr><td bgcolor="#8f1538" style="border-radius:999px;text-align:center">
         <a href="${emailEscape(storeUrl.toString())}" style="display:inline-block;padding:14px 26px;border:1px solid #8f1538;border-radius:999px;color:#fff8ee;text-decoration:none;font-size:15px;font-weight:bold">${emailEscape(storeLinkLabel)} &larr;</a>
       </td></tr></table>`;
  const html = `<!doctype html>
<html lang="${language}" dir="${rtl ? "rtl" : "ltr"}">
  <head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
  <body style="margin:0;padding:0;background:#f2ece2;font-family:Tahoma,Arial,sans-serif;color:#38251f">
    <div style="display:none;max-height:0;overflow:hidden;opacity:0">${emailEscape(scope)} · ${emailEscape(marketName)}</div>
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" bgcolor="#f2ece2">
      <tr><td align="center" style="padding:32px 14px">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="max-width:600px">
          <tr><td align="center" bgcolor="#8f1538" style="padding:25px 24px;border-radius:18px 18px 0 0;color:#fff8ee">
            <div dir="ltr" style="font-family:Georgia,serif;font-size:28px;letter-spacing:2px;font-weight:bold">RAYHANA</div>
            <div style="margin-top:7px;font-size:12px;letter-spacing:1px;color:#f2d9bd">YALDA · ${emailEscape(language === "fa" ? "شب چله" : language === "ps" ? "د یلدا شپه" : "YALDA NIGHT")}</div>
          </td></tr>
          <tr><td bgcolor="#fffaf3" style="padding:30px 28px 32px;border:1px solid #e8d8c6;border-top:0;border-radius:0 0 18px 18px">
            <h1 style="margin:0 0 10px;text-align:${align};font-size:24px;line-height:1.45;color:#351c18">${emailEscape(title)}</h1>
            <p style="margin:0 0 22px;text-align:${align};font-size:15px;line-height:1.8;color:#725d53">${emailEscape(scope)}</p>
            ${contentHtml}
            ${isGift ? "" : `<p style="margin:25px 0 0;text-align:center;font-size:12px;line-height:1.7;color:#907d70">${emailEscape(storeUrl.toString())}</p>`}
          </td></tr>
          <tr><td style="padding:18px 10px;text-align:center;font-size:12px;letter-spacing:1px;color:#8e786c">RAYHANA · MADE FOR MOMENTS TOGETHER</td></tr>
        </table>
      </td></tr>
    </table>
  </body>
</html>`;
  await transporter.sendMail({
    from: ENV.SMTP_FROM_EMAIL || ENV.SMTP_USER!,
    to,
    subject: title,
    text: plainText,
    html,
  });
};
