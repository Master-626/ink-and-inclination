import { PROJECT_URL } from "../story/prompts";

export function paintEndingCard(
  canvas: HTMLCanvasElement,
  input: { ending: string; lines: string[] },
): void {
  const width = 1080;
  const height = 1350;
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  ctx.fillStyle = "#F6F1E7";
  ctx.fillRect(0, 0, width, height);
  ctx.strokeStyle = "#A78348";
  ctx.lineWidth = 8;
  ctx.strokeRect(46, 46, width - 92, height - 92);
  ctx.strokeStyle = "#345448";
  ctx.lineWidth = 2;
  ctx.strokeRect(68, 68, width - 136, height - 136);
  ctx.fillStyle = "#345448";
  ctx.font = "italic 70px Georgia, 'Liberation Serif', serif";
  ctx.fillText("Ink & Inclination", 100, 190);
  ctx.font = "34px Georgia, 'Liberation Serif', serif";
  ctx.fillStyle = "#625F57";
  ctx.fillText("墨迹与心意", 100, 246);
  ctx.fillStyle = "#282D2A";
  ctx.font = "58px Georgia, 'Liberation Serif', serif";
  let y = wrapText(ctx, input.ending, 100, 390, 860, 72);
  y += 36;
  ctx.font = "32px Georgia, 'Liberation Serif', serif";
  ctx.fillStyle = "#282D2A";
  for (const line of input.lines.slice(0, 3)) {
    y = wrapText(ctx, line, 100, y, 860, 46);
    y += 16;
  }
  ctx.fillStyle = "#79546D";
  ctx.font = "26px Georgia, 'Liberation Serif', serif";
  ctx.fillText(PROJECT_URL, 100, height - 120);
}

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number,
): number {
  const spaced = /\s/.test(text);
  const units = spaced ? text.split(/\s+/) : [...text];
  const glue = spaced ? " " : "";
  let line = "";
  for (const unit of units) {
    const trial = line ? `${line}${glue}${unit}` : unit;
    if (ctx.measureText(trial).width > maxWidth && line) {
      ctx.fillText(line, x, y);
      y += lineHeight;
      line = unit;
    } else {
      line = trial;
    }
  }
  if (line) {
    ctx.fillText(line, x, y);
    y += lineHeight;
  }
  return y;
}

export function downloadCanvas(canvas: HTMLCanvasElement, filename: string): void {
  const link = document.createElement("a");
  link.href = canvas.toDataURL("image/png");
  link.download = filename;
  link.click();
}
