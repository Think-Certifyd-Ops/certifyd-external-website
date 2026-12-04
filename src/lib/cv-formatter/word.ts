import { strToU8, unzipSync, zipSync } from "fflate";
import { fieldKey, isSection, MAX_FIELD_TEXT, type FieldKey } from "./fields";

const MAIN_PART = "word/document.xml";
const WORD_NS = [
  "http://schemas.openxmlformats.org/wordprocessingml/2006/main",
  "http://purl.oclc.org/ooxml/wordprocessingml/main",
];
const XML_NS = "http://www.w3.org/XML/1998/namespace";
const MAX_EXPANDED_BYTES = 40 * 1024 * 1024;
const MAX_XML_BYTES = 5 * 1024 * 1024;
const MAX_SLOTS = 100;
export const DOCX_MIME = "application/vnd.openxmlformats-officedocument.wordprocessingml.document";

type Archive = ReturnType<typeof unzipSync>;

export type TemplateSlot = {
  id: number;
  label: string;
  field?: FieldKey;
  multiline: boolean;
};

type Edit = Omit<TemplateSlot, "id"> & {
  target: Element;
  start: number;
  end: number;
  leadingSpace?: boolean;
  afterHeading?: boolean;
  control?: Element;
};

function unpackWord(bytes: ArrayBuffer, template: boolean): Archive {
  const error = template
    ? "Choose an editable Word template saved as .docx."
    : "Choose a Word CV saved as .docx, or use a text-based PDF or plain text file.";
  const seen = new Set<string>();
  let expanded = 0;
  let files: Archive;
  try {
    files = unzipSync(new Uint8Array(bytes), {
      filter({ name, originalSize }) {
        if (seen.has(name) || name.startsWith("/") || name.includes("\\")
          || name.split("/").some((part) => ["..", "__proto__", "constructor"].includes(part))) {
          throw new Error("Invalid ZIP entry");
        }
        seen.add(name);
        if (seen.size > 2000) throw new Error("Too many entries");
        if (!template && name !== MAIN_PART && name !== "[Content_Types].xml") return false;
        if (template && /(?:vbaProject|activeX\/|embeddings\/)/i.test(name)) {
          throw new Error("Embedded objects are not supported");
        }
        expanded += originalSize;
        if (expanded > MAX_EXPANDED_BYTES || (name === MAIN_PART && originalSize > MAX_XML_BYTES)) {
          throw new Error("Expanded file is too large");
        }
        return true;
      },
    });
  } catch {
    throw new Error(error);
  }
  if (!files[MAIN_PART]?.length || !files["[Content_Types].xml"]) throw new Error(error);
  return files;
}

function parseWord(bytes: Uint8Array): Document {
  const xml = new TextDecoder().decode(bytes);
  if (/<!DOCTYPE/i.test(xml)) throw new Error("Save a fresh .docx copy in Word and try again.");
  const doc = new DOMParser().parseFromString(xml, "application/xml");
  if (doc.documentElement.localName !== "document" || !WORD_NS.includes(doc.documentElement.namespaceURI ?? "")) {
    throw new Error("The Word file could not be read. Save a fresh .docx copy and try again.");
  }
  return doc;
}

function elements(parent: Element, name: string) {
  return Array.from(parent.getElementsByTagNameNS(parent.ownerDocument.documentElement.namespaceURI, name));
}

function child(parent: Element, name: string) {
  const ns = parent.ownerDocument.documentElement.namespaceURI;
  return Array.from(parent.children).find((element) => element.namespaceURI === ns && element.localName === name);
}

function enclosing(node: Element, name: string): Element | null {
  const ns = node.ownerDocument.documentElement.namespaceURI;
  for (let parent = node.parentElement; parent; parent = parent.parentElement) {
    if (parent.namespaceURI === ns && parent.localName === name) return parent;
  }
  return null;
}

function wordElement(parent: Element, name: string) {
  return parent.ownerDocument.createElementNS(parent.ownerDocument.documentElement.namespaceURI, "w:" + name);
}

function textNodes(element: Element) {
  const paragraph = element.localName === "p" ? element : enclosing(element, "p");
  return elements(element, "t").filter((node) => !paragraph || enclosing(node, "p") === paragraph);
}

function plainText(element: Element) {
  return textNodes(element).map((node) => node.textContent ?? "").join("");
}

export function readWordCv(bytes: ArrayBuffer) {
  const doc = parseWord(unpackWord(bytes, false)[MAIN_PART]);
  return elements(doc.documentElement, "p").map((paragraph) => {
    const ns = paragraph.namespaceURI;
    return Array.from(paragraph.getElementsByTagNameNS(ns, "*"))
      .filter((node) => enclosing(node, "p") === paragraph)
      .map((node) => {
        if (node.localName === "t") return node.textContent;
        if (node.localName === "br" || node.localName === "cr") return "\n";
        if (node.localName === "tab") return " ";
        return "";
      })
      .join("");
  }).join("\n");
}

function cleanLabel(label: string) {
  return label
    .replace(/^(?:enter|insert|type|add|write|provide)\s+(?:your\s+)?/i, "")
    .replace(/([a-z])([A-Z])/g, "$1 $2")
    .replace(/[_]+/g, " ")
    .trim();
}

function emptyMark(raw: string) {
  return /^[\s_.⋯…—–-]*$/.test(raw)
    || /^\[\s*(?:enter|insert|type|add|write|provide)\s+(?:text\s+)?here\s*\]$/i.test(raw);
}

function labelLike(raw: string) {
  return raw.length <= 70 && /^[\p{L}][\p{L}\p{N} &/'’(),.-]+$/u.test(raw);
}

function getEdits(doc: Document): Edit[] {
  const root = doc.documentElement;
  const edits: Edit[] = [];
  const assigned = new Set<Element>();
  const controlParagraphs = new Set<Element>();
  const paragraphs = elements(root, "p");

  function add(label: string, target: Element, start: number, end: number,
    options: Pick<Edit, "leadingSpace" | "afterHeading" | "control"> = {}) {
    const cleaned = cleanLabel(label);
    if (!labelLike(cleaned)) return;
    const field = fieldKey(cleaned);
    const display = cleaned.charAt(0).toUpperCase() + cleaned.slice(1);
    edits.push({ label: display, field, target, start, end, multiline: isSection(field), ...options });
    assigned.add(target);
  }

  for (const control of elements(root, "sdt")) {
    const props = child(control, "sdtPr");
    const content = child(control, "sdtContent");
    if (!props || !content || child(props, "lock")) continue;
    const ns = root.namespaceURI;
    const label = child(props, "alias")?.getAttributeNS(ns, "val")
      || child(props, "tag")?.getAttributeNS(ns, "val");
    const paragraph = enclosing(control, "p");
    const inside = elements(content, "p");
    const target = paragraph ? content : inside.length === 1 ? inside[0] : null;
    if (label && target && (child(props, "showingPlcHdr") || emptyMark(plainText(target)))) {
      const count = edits.length;
      add(label, target, 0, plainText(target).length, { control: props });
      if (edits.length > count) controlParagraphs.add(paragraph ?? target);
    }
  }

  for (const paragraph of paragraphs) {
    if (controlParagraphs.has(paragraph)) continue;
    const text = plainText(paragraph);
    for (const match of text.matchAll(/\{\{\s*([^{}\r\n]{2,70}?)\s*\}\}|\[\s*([^\[\]\r\n]{2,70}?)\s*\]|«\s*([^«»\r\n]{2,70}?)\s*»/g)) {
      const label = match[1] ?? match[2] ?? match[3];
      // Brackets also occur in ordinary prose. Only treat recognised fields or explicit prompts as fields.
      if (match[2] && (emptyMark(match[0])
        || (!fieldKey(cleanLabel(label)) && !/^(?:enter|insert|type|add|write|provide)\b/i.test(label)))) continue;
      add(label, paragraph, match.index, match.index + match[0].length);
    }
  }

  for (const row of elements(root, "tr")) {
    const cells = Array.from(row.children).filter((cell) => cell.namespaceURI === root.namespaceURI && cell.localName === "tc");
    for (let index = 0; index + 1 < cells.length; index++) {
      const labelParagraph = child(cells[index], "p");
      const target = child(cells[index + 1], "p");
      if (!labelParagraph || !target || assigned.has(target) || controlParagraphs.has(target)
        || elements(cells[index + 1], "p").length !== 1) continue;
      const label = plainText(labelParagraph).trim().replace(/:\s*$/, "");
      const raw = plainText(target);
      if (fieldKey(label) && emptyMark(raw) && !elements(target, "drawing").length) {
        add(label, target, 0, raw.length);
        assigned.add(labelParagraph);
      }
    }
  }

  for (const paragraph of paragraphs) {
    if (controlParagraphs.has(paragraph)) continue;
    const text = plainText(paragraph);
    if (assigned.has(paragraph)) continue;

    const inline = /^(\s*[^:\n]{2,70}?)(\s*:\s*)(.*)$/.exec(text);
    if (inline && emptyMark(inline[3])) {
      add(inline[1].trim(), paragraph, inline[1].length + inline[2].length, text.length,
        { leadingSpace: !/\s$/.test(inline[2]) });
    }
  }

  for (const paragraph of paragraphs) {
    if (assigned.has(paragraph) || controlParagraphs.has(paragraph) || enclosing(paragraph, "tbl")) continue;
    const label = plainText(paragraph).trim();
    const field = fieldKey(label);
    if (!field) continue;
    const next = paragraph.nextElementSibling;
    if (next?.localName === "p" && emptyMark(plainText(next)) && !assigned.has(next)
      && !controlParagraphs.has(next) && !elements(next, "drawing").length) {
      add(label, next, 0, plainText(next).length);
    } else if (isSection(field) && (!next || next.localName === "sectPr"
      || (next.localName === "p" && !assigned.has(next) && !controlParagraphs.has(next)
        && isSection(fieldKey(plainText(next).trim()))))) {
      add(label, paragraph, 0, 0, { afterHeading: true });
    }
  }

  edits.sort((left, right) => {
    if (left.target === right.target) return left.start - right.start;
    return left.target.compareDocumentPosition(right.target) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1;
  });
  if (!edits.length) {
    throw new Error("No fillable fields found. Try a blank Word template with labelled spaces, or add placeholders such as {{Full name}} and {{Employment history}}.");
  }
  if (edits.length > MAX_SLOTS) {
    throw new Error("This template has too many fillable fields. Use a shorter CV template with at most 100 fields.");
  }
  return edits;
}

function setText(node: Element, value: string) {
  node.setAttributeNS(XML_NS, "xml:space", "preserve");
  node.textContent = value;
}

function appendText(target: Element, value: string) {
  const run = wordElement(target, "r");
  const node = wordElement(target, "t");
  target.append(run);
  run.append(node);
  insertLines(node, "", value, "");
}

function insertLines(anchor: Element, before: string, value: string, after: string) {
  const lines = value.split("\n");
  setText(anchor, before + lines[0] + (lines.length === 1 ? after : ""));
  let previous = anchor;
  for (let index = 1; index < lines.length; index++) {
    const next = wordElement(anchor, "t");
    setText(next, lines[index] + (index === lines.length - 1 ? after : ""));
    previous.after(wordElement(anchor, "br"), next);
    previous = next;
  }
}

function replaceRange(edit: Edit, value: string) {
  const nodes = textNodes(edit.target);
  if (!nodes.length) {
    appendText(edit.target, value);
    return;
  }
  const offsets: { node: Element; start: number; end: number; text: string }[] = [];
  let offset = 0;
  for (const node of nodes) {
    const text = node.textContent ?? "";
    offsets.push({ node, start: offset, end: offset + text.length, text });
    offset += text.length;
  }

  if (edit.start === edit.end) {
    const part = offsets.find((part) => edit.start < part.end) ?? offsets[offsets.length - 1];
    const index = edit.start - part.start;
    insertLines(part.node, part.text.slice(0, index), value, part.text.slice(index));
    return;
  }

  const overlaps = offsets.filter((part) => part.end > edit.start && part.start < edit.end);
  const first = overlaps[0];
  if (!first) return;
  const before = first.text.slice(0, edit.start - first.start);
  const after = first.end > edit.end ? first.text.slice(edit.end - first.start) : "";
  insertLines(first.node, before, value, after);
  for (const part of overlaps.slice(1)) {
    setText(part.node, part.end > edit.end ? part.text.slice(edit.end - part.start) : "");
  }
}

export function openTemplate(bytes: ArrayBuffer) {
  const files = unpackWord(bytes, true);
  const slots: TemplateSlot[] = getEdits(parseWord(files[MAIN_PART])).map(({ label, field, multiline }, id) => ({
    id, label, field, multiline,
  }));

  return {
    slots,
    exportWord(values: string[]) {
      const doc = parseWord(files[MAIN_PART]);
      const edits = getEdits(doc);
      for (let index = edits.length - 1; index >= 0; index--) {
        const edit = edits[index];
        const value = (values[index] ?? "")
          .slice(0, MAX_FIELD_TEXT)
          .replace(/\r\n?/g, "\n")
          .replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\uFFFE\uFFFF]/g, "")
          .trim();
        if (!value) continue;
        if (edit.afterHeading) {
          const paragraph = wordElement(edit.target, "p");
          edit.target.after(paragraph);
          appendText(paragraph, value);
        } else {
          replaceRange(edit, (edit.leadingSpace ? " " : "") + value);
          if (edit.control) child(edit.control, "showingPlcHdr")?.remove();
        }
      }
      const documentXml = strToU8(new XMLSerializer().serializeToString(doc));
      return zipSync({ ...files, [MAIN_PART]: documentXml }, { level: 1 });
    },
  };
}
