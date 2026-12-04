import type { TextItem } from "pdfjs-dist/types/src/display/api";
import { MAX_CV_TEXT } from "./fields";
import { readWordCv } from "./word";

export const MAX_FILE_BYTES = 10 * 1024 * 1024;

export function validateCvFile(file: File, kind: "template" | "cv") {
  const allowed = kind === "template" ? /\.docx$/i : /\.(docx|pdf|txt)$/i;
  if (!allowed.test(file.name)) {
    return kind === "template" ? "Choose a Word template (.docx)." : "Choose a Word, text-based PDF or plain text CV.";
  }
  if (!file.size) return "This file is empty. Choose another file.";
  if (file.size > MAX_FILE_BYTES) return "Choose a file under 10 MB.";
  return undefined;
}

function footerPosition(items: TextItem[], pageBox: number[], number: number) {
  const [left, bottom, right, top] = pageBox;
  const width = right - left;
  const edge = bottom + (top - bottom) * .06;
  // Strip a numbered footer only when the number sits near the bottom edge
  // and is well separated from the other content on that line.
  const marker = items.find((item) => item.str.trim() === String(number)
    && item.transform[4] > left + width * .72 && item.transform[5] < edge);
  if (!marker) return undefined;
  const [x, y] = marker.transform.slice(4);
  const footer = items.filter((item) => item !== marker && item.str.trim()
    && Math.abs(item.transform[5] - y) < 2);
  return footer.every((item) => x - item.transform[4] - item.width > width * .18) ? y : undefined;
}

async function readPdf(bytes: ArrayBuffer) {
  const { getDocument, PDFWorker } = await import("pdfjs-dist");
  // Use the same package version for the parser and its worker, served from Certifyd.
  const port = new Worker(new URL("pdfjs-dist/build/pdf.worker.min.mjs", import.meta.url), { type: "module" });
  const worker = PDFWorker.create({ port });
  let documentTask: ReturnType<typeof getDocument> | undefined;
  try {
    documentTask = getDocument({
      data: new Uint8Array(bytes),
      worker,
      useWasm: false,
      useSystemFonts: false,
      disableFontFace: true,
    });
    const pdf = await documentTask.promise;
    if (pdf.numPages > 30) {
      throw new Error("This PDF has more than 30 pages. Use a shorter CV or a Word copy.");
    }
    const pages = [];
    for (let number = 1; number <= pdf.numPages; number++) {
      const page = await pdf.getPage(number);
      const { items } = await page.getTextContent();
      const textItems = items.filter((item): item is TextItem => "str" in item);
      const footer = footerPosition(textItems, page.view, number);
      let previous: { x: number; y: number; width: number; height: number } | undefined;
      let text = "";
      for (const item of textItems) {
        if (footer !== undefined && Math.abs(item.transform[5] - footer) < 2) continue;
        if (!item.str && item.hasEOL) {
          if (text && !text.endsWith("\n")) text += "\n";
          previous = undefined;
          continue;
        }
        const position = {
          x: item.transform[4], y: item.transform[5],
          width: item.width, height: item.height,
        };
        if (previous) {
          if (Math.abs(position.y - previous.y) > Math.max(previous.height, position.height) * .45) {
            text += "\n";
          } else if (position.x - previous.x - previous.width > Math.max(previous.height, position.height) * .12
            && !/\s$/.test(text) && !/^\s/.test(item.str)) {
            text += " ";
          }
        }
        text += item.str + (item.hasEOL ? "\n" : "");
        if (text.length > MAX_CV_TEXT) break;
        previous = item.hasEOL ? undefined : position;
      }
      pages.push(text);
      if (pages.reduce((length, pageText) => length + pageText.length, 0) > MAX_CV_TEXT) break;
    }
    return pages.join("\n");
  } catch (error) {
    if (error instanceof Error && error.message.startsWith("This PDF has more than")) throw error;
    if (error instanceof Error && error.name === "PasswordException") {
      throw new Error("This PDF is password-protected. Choose an unlocked PDF or a Word copy.");
    }
    throw new Error("This PDF could not be read. Try a Word copy or a PDF with selectable text.");
  } finally {
    try {
      await documentTask?.destroy();
    } finally {
      worker.destroy();
      port.terminate();
    }
  }
}

export async function readCv(file: File) {
  const bytes = await file.arrayBuffer();
  let text: string;
  if (/\.docx$/i.test(file.name)) {
    text = readWordCv(bytes);
  } else if (/\.pdf$/i.test(file.name)) {
    text = await readPdf(bytes);
  } else {
    const bom = new Uint8Array(bytes, 0, Math.min(bytes.byteLength, 2));
    const encoding = bom[0] === 255 && bom[1] === 254 ? "utf-16le" : bom[0] === 254 && bom[1] === 255 ? "utf-16be" : "utf-8";
    text = new TextDecoder(encoding).decode(bytes);
  }

  if (text.length > MAX_CV_TEXT) {
    throw new Error("This CV has too much text to process. Choose a shorter copy.");
  }
  const cleaned = text.replace(/\r\n?/g, "\n").trim();
  if (!/[\p{L}\p{N}]/u.test(cleaned) || cleaned.includes("\0") || cleaned.startsWith("%PDF-")) {
    throw new Error("No readable text found. Choose a Word CV, plain text file or a PDF with selectable text.");
  }
  return cleaned;
}
