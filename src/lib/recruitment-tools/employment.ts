import { extractFields } from "../cv-formatter/fields";
import { monthIndex } from "./dates";

export type EmploymentEntry = {
  role: string;
  start: string;
  end: string;
  ongoing: boolean;
  source: string;
};

const monthNames = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];
const namedMonth = "(?:jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|jun(?:e)?|jul(?:y)?|aug(?:ust)?|sept?(?:ember)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)";
const year = "(?:19|20)\\d{2}";
const dateToken = "(?:" + namedMonth + "\\.?\\s+" + year + "|" + year + "-(?:0[1-9]|1[0-2])|(?:0?[1-9]|1[0-2])[/\\.]" + year + "|" + year + ")";
const dateRange = new RegExp("\\b(" + dateToken + ")\\s*(?:[-–—]|\\bto\\b|\\buntil\\b)\\s*(" + dateToken + "|present|current|ongoing|now)\\b", "i");

function monthValue(value: string) {
  if (monthIndex(value) !== undefined) return value;
  const match = /^(\d{1,2})[/\.](\d{4})$/.exec(value);
  if (match) return match[2] + "-" + match[1].padStart(2, "0");
  const named = /^([a-z]+)\.?\s+(\d{4})$/i.exec(value);
  const number = named ? monthNames.indexOf(named[1].toLowerCase().slice(0, 3)) + 1 : 0;
  return named && number ? named[2] + "-" + String(number).padStart(2, "0") : "";
}

export function editableEmployment(text: string) {
  const source = extractFields(text).experience ?? "";
  const lines = source.split(/\r?\n/).map((row) => row.trim()).filter(Boolean);
  const entries: EmploymentEntry[] = [];
  for (let index = 0; index < lines.length && entries.length < 40; index++) {
    const line = lines[index];
    const match = dateRange.exec(line);
    if (!match) continue;
    const inlineRole = (line.slice(0, match.index) || line.slice(match.index + match[0].length))
      .replace(/^[\s(·|,–—-]+|[\s)·|,–—-]+$/g, "");
    const previous = lines[index - 1];
    const precedingLabel = previous && !dateRange.test(previous) ? previous : "";
    const locationLine = /\b(?:United Kingdom|England|Scotland|Wales|Northern Ireland|UK)\s*$/i.test(inlineRole)
      || Boolean(precedingLabel && /[·|]/.test(precedingLabel) && /,/.test(inlineRole));
    const role = precedingLabel && (!inlineRole || locationLine) ? precedingLabel : inlineRole;
    entries.push({
      role: role.slice(0, 180),
      start: monthValue(match[1]),
      end: monthValue(match[2]),
      ongoing: /^(?:present|current|ongoing|now)$/i.test(match[2]),
      source: [role === precedingLabel ? precedingLabel : "", line].filter(Boolean).join("\n"),
    });
  }
  return { entries, source };
}
