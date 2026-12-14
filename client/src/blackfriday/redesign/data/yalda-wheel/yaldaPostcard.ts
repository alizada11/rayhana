import type { Language } from "./catalog";

export type YaldaPostcardContent = {
  title: string;
  edition: string;
  stamp: string;
  couplet: readonly [string, string];
  attribution: string;
  sourceUrl: string;
  invitation: string;
  originalNote: string;
};

const palette = {
  paper: "#FFF8EE",
  cream: "#F3E7D6",
  red: "#8F1538",
  burgundy: "#5B1028",
  green: "#244B35",
  gold: "#C9A45C",
  ink: "#78503A",
};

/** Shared by the local PNG renderer and its source-controlled layout checks. */
export function drawYaldaPostcard(
  context: CanvasRenderingContext2D,
  logo: HTMLImageElement,
  photograph: HTMLImageElement,
  story: YaldaPostcardContent,
  invitationUrl: string,
  language: Language,
  wrap: (
    context: CanvasRenderingContext2D,
    text: string,
    width: number
  ) => string[]
) {
  context.fillStyle = palette.paper;
  context.fillRect(0, 0, 1080, 1920);
  context.strokeStyle = palette.gold;
  context.lineWidth = 1.5;
  context.strokeRect(44, 44, 992, 1832);
  context.strokeRect(72, 72, 936, 1776);

  // A restrained airmail edge: no official postage, dates or visitor identifier.
  const colors = [palette.red, palette.gold, palette.green];
  context.lineWidth = 9;
  for (let x = 54, index = 0; x < 1020; x += 38, index++) {
    context.strokeStyle = colors[index % colors.length];
    context.beginPath();
    context.moveTo(x, 57);
    context.lineTo(Math.min(x + 20, 1024), 57);
    context.moveTo(x, 1863);
    context.lineTo(Math.min(x + 20, 1024), 1863);
    context.stroke();
  }
  for (let y = 83, index = 0; y < 1836; y += 38, index++) {
    context.strokeStyle = colors[index % colors.length];
    context.beginPath();
    context.moveTo(57, y);
    context.lineTo(57, y + 20);
    context.moveTo(1023, y);
    context.lineTo(1023, y + 20);
    context.stroke();
  }

  // Crop only the seasonal photograph; the actual brand logo is always contained.
  context.save();
  context.beginPath();
  context.roundRect(108, 150, 864, 480, 18);
  context.clip();
  const cropHeight = photograph.naturalWidth * (480 / 864);
  const sourceY = Math.max(0, (photograph.naturalHeight - cropHeight) * 0.58);
  context.drawImage(
    photograph,
    0,
    sourceY,
    photograph.naturalWidth,
    cropHeight,
    108,
    150,
    864,
    480
  );
  const fade = context.createLinearGradient(0, 450, 0, 630);
  fade.addColorStop(0, "rgba(255,248,238,0)");
  fade.addColorStop(1, "rgba(255,248,238,0.45)");
  context.fillStyle = fade;
  context.fillRect(108, 450, 864, 180);
  context.restore();

  // Perforated decorative pomegranate stamp, overlapping photo and paper.
  context.save();
  context.translate(875, 638);
  context.rotate(0.08);
  context.fillStyle = palette.paper;
  context.fillRect(-72, -84, 144, 176);
  context.fillStyle = palette.cream;
  for (let x = -66; x <= 66; x += 12) {
    context.beginPath();
    context.arc(x, -84, 3, 0, Math.PI * 2);
    context.arc(x, 92, 3, 0, Math.PI * 2);
    context.fill();
  }
  for (let y = -72; y <= 84; y += 12) {
    context.beginPath();
    context.arc(-72, y, 3, 0, Math.PI * 2);
    context.arc(72, y, 3, 0, Math.PI * 2);
    context.fill();
  }
  context.strokeStyle = palette.gold;
  context.lineWidth = 1.5;
  context.strokeRect(-61, -72, 122, 151);
  context.fillStyle = palette.red;
  context.beginPath();
  context.ellipse(0, -9, 34, 39, 0, 0, Math.PI * 2);
  context.fill();
  context.beginPath();
  context.moveTo(-15, -43);
  context.lineTo(-19, -59);
  context.lineTo(-5, -52);
  context.lineTo(0, -65);
  context.lineTo(7, -52);
  context.lineTo(20, -59);
  context.lineTo(16, -43);
  context.closePath();
  context.fill();
  context.fillStyle = palette.gold;
  for (const [x, y] of [
    [-11, -19],
    [9, -24],
    [0, -4],
    [-13, 7],
    [13, 10],
  ]) {
    context.beginPath();
    context.ellipse(x, y, 3, 4, -0.3, 0, Math.PI * 2);
    context.fill();
  }
  context.direction = language === "en" ? "ltr" : "rtl";
  context.textAlign = "center";
  context.textBaseline = "top";
  context.font = "700 23px Vazirmatn, sans-serif";
  context.fillStyle = palette.burgundy;
  context.fillText(story.stamp, 0, 43);
  context.restore();

  // Soft cancellation waves make this read as a keepsake postcard, not a coupon.
  context.strokeStyle = "rgba(120,80,58,0.38)";
  context.lineWidth = 2;
  for (let row = 0; row < 3; row++) {
    context.beginPath();
    context.moveTo(640, 641 + row * 14);
    context.bezierCurveTo(
      690,
      615 + row * 14,
      720,
      667 + row * 14,
      775,
      641 + row * 14
    );
    context.stroke();
  }

  const scale = Math.min(330 / logo.naturalWidth, 95 / logo.naturalHeight);
  context.drawImage(
    logo,
    540 - (logo.naturalWidth * scale) / 2,
    742 - (logo.naturalHeight * scale) / 2,
    logo.naturalWidth * scale,
    logo.naturalHeight * scale
  );

  context.textAlign = "center";
  context.textBaseline = "top";
  const direction = language === "en" ? "ltr" : "rtl";
  function block(
    text: string,
    y: number,
    height: number,
    size: number,
    minimum: number,
    width: number,
    color: string,
    textDirection: CanvasDirection,
    weight = 400,
    centered = false,
    preferOriginalLines = false
  ) {
    context.direction = textDirection;
    context.fillStyle = color;
    let lines: string[] = [];
    for (; size >= minimum; size -= 2) {
      context.font = `${weight} ${size}px Vazirmatn, sans-serif`;
      lines = wrap(context, text, width);
      const originalLinesFit =
        !preferOriginalLines ||
        lines.length === text.split("\n").length ||
        size === minimum;
      if (originalLinesFit && lines.length * size * 1.5 <= height) break;
    }
    if (size < minimum) throw new Error("Postcard text exceeds safe area");
    const top = y + (centered ? (height - lines.length * size * 1.5) / 2 : 0);
    lines.forEach((line, index) =>
      context.fillText(line, 540, top + index * size * 1.5)
    );
  }

  block(story.edition, 102, 42, 24, 20, 800, palette.ink, direction);
  block(
    story.title,
    822,
    180,
    58,
    42,
    800,
    palette.burgundy,
    direction,
    700,
    true
  );

  context.strokeStyle = palette.gold;
  context.lineWidth = 1.5;
  context.beginPath();
  context.moveTo(170, 1036);
  context.lineTo(480, 1036);
  context.moveTo(600, 1036);
  context.lineTo(910, 1036);
  context.stroke();
  context.fillStyle = palette.red;
  context.beginPath();
  context.moveTo(540, 1025);
  context.lineTo(551, 1036);
  context.lineTo(540, 1047);
  context.lineTo(529, 1036);
  context.closePath();
  context.fill();

  block(
    story.couplet.join("\n"),
    1062,
    300,
    52,
    34,
    800,
    palette.burgundy,
    "rtl",
    400,
    true,
    true
  );
  block(story.attribution, 1400, 58, 30, 24, 800, palette.green, direction);
  block(story.sourceUrl, 1460, 60, 22, 18, 820, palette.ink, "ltr");
  block(story.invitation, 1550, 180, 32, 24, 800, palette.burgundy, direction);
  block(story.originalNote, 1750, 48, 22, 18, 820, palette.ink, direction);
  block(invitationUrl, 1806, 50, 20, 14, 850, palette.ink, "ltr");
}
