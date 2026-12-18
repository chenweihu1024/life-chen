import { PDFDocument } from "pdf-lib";

const A4 = { w: 595.28, h: 841.89 };
const MARGIN = 40;
const MAX_TEXT_PAGES = 20;

const IMAGE_EXT = new Set(["png", "jpg", "jpeg", "gif", "webp", "bmp", "avif", "svg"]);
const TEXT_EXT = new Set(["txt", "md", "csv", "json", "log", "text"]);

export const convertNote =
  "可以转图片和纯文本：PNG、JPG、GIF、WebP、BMP、SVG、TXT、MD、CSV、JSON。别的格式会告诉你转不了。";

export class ConvertError extends Error {}

function extension(name: string) {
  const dot = name.lastIndexOf(".");
  return dot >= 0 ? name.slice(dot + 1).toLowerCase() : "";
}

export function fileKind(file: File): "image" | "text" | "unsupported" {
  const ext = extension(file.name);
  if (file.type.startsWith("image/") || IMAGE_EXT.has(ext)) return "image";
  if (file.type.startsWith("text/") || TEXT_EXT.has(ext)) return "text";
  return "unsupported";
}

function canvasToPng(canvas: HTMLCanvasElement) {
  return new Promise<Uint8Array>((resolve, reject) => {
    canvas.toBlob(async (blob) => {
      if (!blob) {
        reject(new ConvertError("预览画不出来，这份文件转不了。"));
        return;
      }
      resolve(new Uint8Array(await blob.arrayBuffer()));
    }, "image/png");
  });
}

function loadImage(file: File) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const image = new Image();
    image.onload = () => {
      URL.revokeObjectURL(url);
      resolve(image);
    };
    image.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new ConvertError("这张图读不出来，转不了 PDF。"));
    };
    image.src = url;
  });
}

async function rasterImage(file: File) {
  const image = await loadImage(file);
  const width = image.naturalWidth || image.width;
  const height = image.naturalHeight || image.height;
  if (!width || !height) throw new ConvertError("这张图没有尺寸，转不了 PDF。");
  const scale = Math.min(1, 2000 / Math.max(width, height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(width * scale));
  canvas.height = Math.max(1, Math.round(height * scale));
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new ConvertError("预览画不出来，这份文件转不了。");
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
  return canvasToPng(canvas);
}

async function embedImage(pdf: PDFDocument, file: File) {
  const ext = extension(file.name);
  const bytes = new Uint8Array(await file.arrayBuffer());
  if (bytes.byteLength === 0) throw new ConvertError("这个文件是空的。");
  try {
    if (file.type === "image/png" || ext === "png") return await pdf.embedPng(bytes);
    if (file.type === "image/jpeg" || ext === "jpg" || ext === "jpeg") return await pdf.embedJpg(bytes);
  } catch {
    // Fall through and paint it in the browser.
  }
  return pdf.embedPng(await rasterImage(file));
}

function paintImagePage(pdf: PDFDocument, image: Awaited<ReturnType<PDFDocument["embedPng"]>>) {
  const page = pdf.addPage([A4.w, A4.h]);
  const maxW = A4.w - MARGIN * 2;
  const maxH = A4.h - MARGIN * 2;
  const scale = Math.min(maxW / image.width, maxH / image.height);
  const w = image.width * scale;
  const h = image.height * scale;
  page.drawImage(image, {
    x: (A4.w - w) / 2,
    y: (A4.h - h) / 2,
    width: w,
    height: h,
  });
}

function wrapLines(ctx: CanvasRenderingContext2D, text: string, maxWidth: number) {
  const lines: string[] = [];
  for (const paragraph of text.replace(/\r\n/g, "\n").replace(/\r/g, "\n").split("\n")) {
    if (!paragraph) {
      lines.push("");
      continue;
    }
    let line = "";
    for (const char of paragraph) {
      const next = line + char;
      if (line && ctx.measureText(next).width > maxWidth) {
        lines.push(line);
        line = char.trim() === "" ? "" : char;
      } else {
        line = next;
      }
    }
    lines.push(line);
  }
  return lines;
}

async function addText(pdf: PDFDocument, file: File) {
  const text = await file.text();
  if (!text.trim()) throw new ConvertError("这个文本文件是空的。");

  const scale = 2;
  const pageW = Math.round(A4.w * scale);
  const pageH = Math.round(A4.h * scale);
  const pad = 72;
  const fontSize = 28;
  const lineHeight = 42;
  const canvas = document.createElement("canvas");
  canvas.width = pageW;
  canvas.height = pageH;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new ConvertError("预览画不出来，这份文件转不了。");
  ctx.font = `${fontSize}px "PingFang SC", "Songti SC", sans-serif`;
  const lines = wrapLines(ctx, text, pageW - pad * 2);
  const perPage = Math.floor((pageH - pad * 2) / lineHeight);
  let truncated = false;
  const pageCount = Math.ceil(lines.length / perPage);

  for (let pageIndex = 0; pageIndex < pageCount; pageIndex += 1) {
    if (pageIndex >= MAX_TEXT_PAGES) {
      truncated = true;
      break;
    }
    ctx.fillStyle = "#f7f4ee";
    ctx.fillRect(0, 0, pageW, pageH);
    ctx.fillStyle = "#1c140e";
    ctx.font = `${fontSize}px "PingFang SC", "Songti SC", sans-serif`;
    const slice = lines.slice(pageIndex * perPage, (pageIndex + 1) * perPage);
    slice.forEach((line, index) => {
      ctx.fillText(line, pad, pad + fontSize + index * lineHeight);
    });
    const image = await pdf.embedPng(await canvasToPng(canvas));
    const page = pdf.addPage([A4.w, A4.h]);
    page.drawImage(image, { x: 0, y: 0, width: A4.w, height: A4.h });
  }

  return truncated ? `内容比较长，只转了前 ${MAX_TEXT_PAGES} 页。` : "";
}

export async function fileToPdf(file: File) {
  const kind = fileKind(file);
  if (kind === "unsupported") {
    throw new ConvertError("这种文件转不了 PDF。可以转图片（PNG、JPG、GIF、WebP、BMP、SVG）和纯文本（TXT、MD、CSV、JSON）。");
  }
  if (file.size === 0) throw new ConvertError("这个文件是空的。");

  const pdf = await PDFDocument.create();
  let note = "";
  if (kind === "image") {
    paintImagePage(pdf, await embedImage(pdf, file));
  } else {
    note = await addText(pdf, file);
  }
  return { bytes: await pdf.save(), note };
}
