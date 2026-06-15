"use client";

import { useEffect, useMemo, useRef, useState } from "react";

type InstagramShareKitProps = {
  title: string;
  insight: string;
  articleUrl: string;
  sourceName: string;
  publishedAt: string;
  category: string;
  signalScore: number;
  confidenceScore: number;
  company?: string;
  modelName?: string;
};

type InstagramKit = {
  postType: string;
  coreSignal: string;
  hook: string;
  headline: string;
  subheadline: string;
  caption: string;
  hashtags: string;
  altText: string;
  imagePrompt: string;
  negativePrompt: string;
};

const CANVAS_WIDTH = 1080;
const CANVAS_HEIGHT = 1350;
const SAFE_X = 96;
const SIGNAL_CYAN = "#00E5FF";
const GRAPHITE = "#07090d";
const PANEL = "#10151c";
const TEXT = "#f7fafc";
const MUTED = "#a7b0bd";

function clampText(value: string, maxLength: number) {
  const normalized = value.replace(/\s+/g, " ").trim();
  if (normalized.length <= maxLength) return normalized;
  return `${normalized.slice(0, maxLength - 1).trim()}...`;
}

function getPostType(category: string, title: string) {
  const text = `${category} ${title}`.toLowerCase();
  if (text.includes("policy") || text.includes("regulation") || text.includes("law")) return "AI Policy Alert";
  if (text.includes("model") || text.includes("gpt") || text.includes("claude") || text.includes("gemini") || text.includes("llama")) return "Model War";
  if (text.includes("funding") || text.includes("market") || text.includes("stock")) return "Market Shock";
  if (text.includes("research") || text.includes("paper")) return "Research Breakthrough";
  if (text.includes("tool") || text.includes("launch") || text.includes("product")) return "Product Launch";
  if (text.includes("safety") || text.includes("risk")) return "Safety/Risk Alert";
  return "Breaking Signal";
}

function buildHeadline(title: string) {
  const cleaned = title
    .replace(/\s*\|\s*.*$/g, "")
    .replace(/\s*-\s*(OpenAI|Anthropic|Google|Meta|Microsoft|NVIDIA).*$/i, "")
    .trim();

  return clampText(cleaned, 72);
}

function buildHashtags(category: string, company?: string, modelName?: string) {
  const tags = ["#AIFreshWire", "#AINews", "#ArtificialIntelligence"];

  if (company) tags.push(`#${company.replace(/[^a-z0-9]/gi, "")}`);
  else if (modelName) tags.push(`#${modelName.replace(/[^a-z0-9]/gi, "")}`);
  else if (category) tags.push(`#${category.replace(/[^a-z0-9]/gi, "")}`);

  tags.push("#TechNews");

  return Array.from(new Set(tags.filter((tag) => tag.length > 1))).slice(0, 5).join(" ");
}

function buildKit(input: InstagramShareKitProps): InstagramKit {
  const postType = getPostType(input.category, input.title);
  const headline = buildHeadline(input.title);
  const subheadline = clampText(input.insight || "A verified AI news signal tracked by AIFreshWire.", 132);
  const sourceLine = `${input.sourceName} / ${new Date(input.publishedAt).toLocaleDateString()}`;
  const confidence = Math.max(0, Math.min(100, input.confidenceScore || 0));
  const signal = Math.max(0, Math.min(100, input.signalScore || 0));
  const hook =
    postType === "Model War"
      ? "The model race just shifted again."
      : postType === "AI Policy Alert"
        ? "The rules around AI are moving again."
        : postType === "Market Shock"
          ? "AI market pressure is showing up fast."
          : "This is the AI signal to watch today.";

  const caption = [
    `${hook}`,
    "",
    headline,
    "",
    subheadline,
    "",
    `Why it matters: this could affect how builders, teams, and AI watchers read the next move in ${input.category || "AI"}.`,
    "",
    `Source: ${sourceLine}`,
    `Signal score: ${signal}/100. Source confidence: ${confidence}/100.`,
    "",
    "Save this for your next AI briefing. Share it with someone tracking the AI market.",
    "",
    input.articleUrl,
  ].join("\n");

  const hashtags = buildHashtags(input.category, input.company, input.modelName);
  const coreSignal = clampText(subheadline, 96);

  const imagePrompt = [
    "Create one premium Instagram feed image for AIFreshWire, 1080x1350 vertical 4:5.",
    `Post type: ${postType}.`,
    `Core news signal: ${coreSignal}`,
    "Visual system: Editorial Intelligence Card.",
    "Subject: a dark graphite AI news intelligence card with one dominant abstract technical focal point representing verified AI signal flow, not a literal screenshot.",
    "Composition: asymmetric editorial grid, large headline-safe zone, one central technical object, subtle source-grid overlays, trust marker area, small brand lockup area.",
    "Mood: credible, sharp, fast, technical, editorial, high-trust.",
    "Lighting: newsroom monitor glow, Signal Cyan rim light, restrained shadows, no glossy purple-blue SaaS gradient.",
    "Materials and texture: charcoal glass, fine paper grain, subtle scanline, data mesh, precise UI-depth panels.",
    "Color palette: near-black graphite, charcoal, deep navy-black, Signal Cyan #00E5FF, neutral white, small verified green accent only if needed.",
    "Camera/render style: premium editorial news poster, crisp high-resolution product-proof energy, mobile-readable composition.",
    "Text overlay instructions: leave clean editable space for headline and source labels; do not render small text; no gibberish text.",
    "Export specs: 1080x1350, Instagram feed post, keep all critical content in the safe center zone.",
  ].join("\n");

  const negativePrompt = [
    "generic robot heads",
    "floating blue brains",
    "random circuit boards",
    "purple-blue SaaS blobs",
    "fake screenshots",
    "fake app interfaces",
    "fake article pages",
    "fake charts",
    "fake benchmark numbers",
    "fake logos",
    "fake quotes",
    "gibberish text",
    "tiny illegible labels",
    "cluttered collage",
    "stock-photo people smiling at laptops",
    "cheap tabloid thumbnail",
    "unverified claims",
    "distorted hands",
  ].join(", ");

  return {
    postType,
    coreSignal,
    hook,
    headline,
    subheadline,
    caption,
    hashtags,
    altText: `AIFreshWire Instagram graphic about ${headline}. Source: ${sourceLine}.`,
    imagePrompt,
    negativePrompt,
  };
}

function wrapLines(ctx: CanvasRenderingContext2D, text: string, maxWidth: number) {
  const words = text.split(" ");
  const lines: string[] = [];
  let line = "";

  words.forEach((word) => {
    const testLine = line ? `${line} ${word}` : word;
    if (ctx.measureText(testLine).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else {
      line = testLine;
    }
  });

  if (line) lines.push(line);
  return lines;
}

function drawRoundedRect(ctx: CanvasRenderingContext2D, x: number, y: number, width: number, height: number, radius: number) {
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + width - radius, y);
  ctx.quadraticCurveTo(x + width, y, x + width, y + radius);
  ctx.lineTo(x + width, y + height - radius);
  ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
  ctx.lineTo(x + radius, y + height);
  ctx.quadraticCurveTo(x, y + height, x, y + height - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

function drawInstagramImage(canvas: HTMLCanvasElement, kit: InstagramKit, input: InstagramShareKitProps) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  canvas.width = CANVAS_WIDTH;
  canvas.height = CANVAS_HEIGHT;

  const gradient = ctx.createLinearGradient(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  gradient.addColorStop(0, "#030507");
  gradient.addColorStop(0.54, GRAPHITE);
  gradient.addColorStop(1, "#111821");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

  ctx.strokeStyle = "rgba(0, 229, 255, 0.08)";
  ctx.lineWidth = 1;
  for (let x = 0; x < CANVAS_WIDTH; x += 72) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, CANVAS_HEIGHT);
    ctx.stroke();
  }
  for (let y = 0; y < CANVAS_HEIGHT; y += 72) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(CANVAS_WIDTH, y);
    ctx.stroke();
  }

  const glow = ctx.createRadialGradient(780, 355, 40, 780, 355, 430);
  glow.addColorStop(0, "rgba(0, 229, 255, 0.38)");
  glow.addColorStop(1, "rgba(0, 229, 255, 0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

  ctx.strokeStyle = "rgba(0, 229, 255, 0.42)";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(690, 260);
  ctx.lineTo(870, 345);
  ctx.lineTo(780, 535);
  ctx.lineTo(610, 430);
  ctx.closePath();
  ctx.stroke();

  ctx.fillStyle = "rgba(0, 229, 255, 0.08)";
  ctx.fill();

  [620, 780, 870].forEach((x, index) => {
    ctx.beginPath();
    ctx.arc(x, [430, 535, 345][index], 12, 0, Math.PI * 2);
    ctx.fillStyle = SIGNAL_CYAN;
    ctx.fill();
  });

  drawRoundedRect(ctx, SAFE_X, 96, 350, 54, 8);
  ctx.fillStyle = "rgba(0, 229, 255, 0.12)";
  ctx.fill();
  ctx.fillStyle = SIGNAL_CYAN;
  ctx.font = "700 25px Arial, sans-serif";
  ctx.fillText(kit.postType.toUpperCase(), SAFE_X + 22, 132);

  ctx.fillStyle = TEXT;
  ctx.font = "800 76px Arial, sans-serif";
  const headlineLines = wrapLines(ctx, kit.headline.toUpperCase(), CANVAS_WIDTH - SAFE_X * 2).slice(0, 4);
  let currentY = 270;
  headlineLines.forEach((line) => {
    ctx.fillText(line, SAFE_X, currentY);
    currentY += 86;
  });

  ctx.fillStyle = MUTED;
  ctx.font = "400 34px Arial, sans-serif";
  const subLines = wrapLines(ctx, kit.subheadline, CANVAS_WIDTH - SAFE_X * 2).slice(0, 4);
  currentY += 26;
  subLines.forEach((line) => {
    ctx.fillText(line, SAFE_X, currentY);
    currentY += 48;
  });

  const metricY = 975;
  drawRoundedRect(ctx, SAFE_X, metricY, CANVAS_WIDTH - SAFE_X * 2, 150, 12);
  ctx.fillStyle = PANEL;
  ctx.fill();
  ctx.strokeStyle = "rgba(255,255,255,0.1)";
  ctx.stroke();

  ctx.fillStyle = SIGNAL_CYAN;
  ctx.font = "700 24px Arial, sans-serif";
  ctx.fillText("SOURCE-BOUND SIGNAL", SAFE_X + 32, metricY + 48);
  ctx.fillStyle = TEXT;
  ctx.font = "800 44px Arial, sans-serif";
  ctx.fillText(`Signal ${input.signalScore || 0}`, SAFE_X + 32, metricY + 104);
  ctx.fillText(`Confidence ${input.confidenceScore || 0}`, SAFE_X + 420, metricY + 104);

  ctx.fillStyle = MUTED;
  ctx.font = "400 24px Arial, sans-serif";
  ctx.fillText(`${input.sourceName} / ${new Date(input.publishedAt).toLocaleDateString()}`, SAFE_X, 1196);

  ctx.fillStyle = TEXT;
  ctx.font = "800 34px Arial, sans-serif";
  ctx.fillText("AIFreshWire", SAFE_X, 1264);
  ctx.fillStyle = SIGNAL_CYAN;
  ctx.font = "700 23px Arial, sans-serif";
  ctx.fillText("LATEST AI NEWS, VERIFIED FAST.", SAFE_X + 250, 1263);
}

function CopyButton({ label, value }: { label: string; value: string }) {
  const [copied, setCopied] = useState(false);

  async function copyValue() {
    await navigator.clipboard.writeText(value);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  }

  return (
    <button
      type="button"
      onClick={copyValue}
      className="rounded-md border border-border-subtle px-3 py-2 text-xs font-bold text-foreground-secondary transition-colors hover:border-signal-cyan hover:text-signal-cyan"
    >
      {copied ? "Copied" : label}
    </button>
  );
}

export function InstagramShareKit(props: InstagramShareKitProps) {
  const [kit, setKit] = useState<InstagramKit | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const generatedKit = useMemo(() => buildKit(props), [props]);

  useEffect(() => {
    if (kit && canvasRef.current) {
      drawInstagramImage(canvasRef.current, kit, props);
    }
  }, [kit, props]);

  function generateKit() {
    setKit(generatedKit);
  }

  function downloadImage() {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const link = document.createElement("a");
    link.download = `${props.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "").slice(0, 60) || "aifreshwire-instagram"}.png`;
    link.href = canvas.toDataURL("image/png");
    link.click();
  }

  return (
    <div className="rounded-lg border border-border-subtle bg-background/60 p-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-bold uppercase text-signal-cyan">Instagram Growth Kit</p>
          <p className="mt-1 text-xs text-foreground-muted">
            Generates one 4:5 post image, caption, hashtags, alt text, and a model-ready visual prompt.
          </p>
        </div>
        <button
          type="button"
          onClick={generateKit}
          className="rounded-lg bg-signal-cyan px-4 py-2 text-sm font-bold text-black transition-transform hover:scale-[1.02] active:scale-[0.98]"
        >
          Generate Instagram Kit
        </button>
      </div>

      {kit ? (
        <div className="mt-5 grid gap-5 lg:grid-cols-[260px_1fr]">
          <div className="space-y-3">
            <canvas ref={canvasRef} className="aspect-[4/5] w-full rounded-lg border border-border-subtle bg-black" />
            <button
              type="button"
              onClick={downloadImage}
              className="w-full rounded-lg bg-foreground px-4 py-2 text-sm font-bold text-background transition-transform hover:scale-[1.02] active:scale-[0.98]"
            >
              Download 1080x1350 PNG
            </button>
          </div>

          <div className="space-y-4">
            <div className="grid gap-3 md:grid-cols-2">
              <div className="rounded-lg border border-border-subtle bg-surface-elevated p-3">
                <div className="mb-2 flex items-center justify-between gap-2">
                  <h3 className="text-sm font-bold text-foreground">Caption</h3>
                  <CopyButton label="Copy caption" value={`${kit.caption}\n\n${kit.hashtags}`} />
                </div>
                <p className="max-h-52 overflow-auto whitespace-pre-wrap text-xs leading-relaxed text-foreground-secondary">
                  {kit.caption}
                  {"\n\n"}
                  {kit.hashtags}
                </p>
              </div>

              <div className="rounded-lg border border-border-subtle bg-surface-elevated p-3">
                <div className="mb-2 flex items-center justify-between gap-2">
                  <h3 className="text-sm font-bold text-foreground">Growth Notes</h3>
                  <CopyButton label="Copy alt" value={kit.altText} />
                </div>
                <ul className="space-y-2 text-xs leading-relaxed text-foreground-secondary">
                  <li>Post as a 4:5 feed image for maximum vertical space.</li>
                  <li>Pin a comment asking: What changes next?</li>
                  <li>Keep this as an original AIFreshWire graphic; avoid reposting screenshots without added editorial value.</li>
                  <li>Use the article URL in bio or Story sticker; Instagram captions do not make links clickable.</li>
                  <li>Alt text: {kit.altText}</li>
                </ul>
              </div>
            </div>

            <div className="rounded-lg border border-border-subtle bg-surface-elevated p-3">
              <div className="mb-2 flex items-center justify-between gap-2">
                <h3 className="text-sm font-bold text-foreground">Image Model Prompt</h3>
                <CopyButton label="Copy prompt" value={`${kit.imagePrompt}\n\nNegative prompt: ${kit.negativePrompt}`} />
              </div>
              <p className="max-h-48 overflow-auto whitespace-pre-wrap text-xs leading-relaxed text-foreground-secondary">
                {kit.imagePrompt}
                {"\n\n"}
                Negative prompt: {kit.negativePrompt}
              </p>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
