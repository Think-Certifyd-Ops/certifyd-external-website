const fieldNames = {
  name: ["full name", "name", "candidate name", "applicant name", "employee name"],
  firstName: ["first name", "given name", "forename"],
  lastName: ["last name", "family name", "surname"],
  email: ["email", "e mail", "email address", "personal email"],
  phone: ["phone", "phone number", "telephone", "telephone number", "mobile", "mobile number", "contact number", "tel"],
  address: ["address", "home address", "postal address"],
  location: ["location", "based in", "town city"],
  profile: ["profile", "personal profile", "personal statement", "professional profile", "summary", "professional summary", "about me", "career summary", "objective"],
  experience: ["work history", "employment history", "employment record", "career history", "previous employment", "work experience", "professional experience", "relevant experience", "experience", "employment"],
  education: ["education", "education and qualifications", "academic qualifications", "educational background"],
  qualifications: ["qualifications", "relevant qualifications", "professional qualifications"],
  skills: ["skills", "key skills", "core skills", "competencies", "core competencies", "technical skills"],
  training: ["training", "courses", "training courses", "mandatory training", "training and certificates", "training and certifications", "certifications", "certificates", "professional development"],
  references: ["references", "referees", "professional references"],
  languages: ["languages", "language skills"],
} as const;

export type FieldKey = keyof typeof fieldNames;
const sectionKeys = new Set<FieldKey>([
  "profile", "experience", "education", "qualifications", "skills", "training", "references", "languages",
]);

const aliases = new Map<string, FieldKey>();
for (const field of Object.keys(fieldNames) as FieldKey[]) {
  for (const alias of fieldNames[field]) aliases.set(alias, field);
}

export const MAX_FIELD_TEXT = 20_000;
export const MAX_CV_TEXT = 160_000;

export function normalizeLabel(value: string) {
  return value
    .normalize("NFKC")
    .replace(/([a-z])([A-Z])/g, "$1 $2")
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();
}

export function fieldKey(label: string): FieldKey | undefined {
  return aliases.get(normalizeLabel(label));
}

export function isSection(field: FieldKey | undefined) {
  return field !== undefined && sectionKeys.has(field);
}

function probableName(value: string) {
  if (/^(?:curriculum vitae|resume|résumé|candidate|applicant|professional|personal|support|care|registered|senior|junior|experienced)\b/i.test(value)) {
    return false;
  }
  const name = value.replace(/^(Ms|Miss|Mrs|Mr|Dr)\.?\s+/i, "");
  return /^[\p{Lu}][\p{L}.'’\-]*(?:[ \u00a0][\p{L}][\p{L}.'’\-]*){1,4}$/u.test(name);
}

const otherHeadings = new Set([
  "additional information", "achievements", "awards", "contact", "contact details", "contact information",
  "hobbies", "interests", "hobbies and interests", "personal details", "personal information", "projects",
  "volunteering", "volunteer experience", "publications", "availability", "professional registration",
]);

export function extractFields(text: string): Partial<Record<FieldKey, string>> {
  const rows = text.split(/\r?\n/).map((line) => line.trim());
  const fields: Partial<Record<FieldKey, string>> = {};
  const headingBlocks: Partial<Record<FieldKey, string[]>> = {};
  const top: string[] = [];
  let section: FieldKey | undefined;
  let seenSection = false;

  for (const row of rows) {
    const labelled = /^([^:]{2,60}):\s*(.*)$/.exec(row);
    const key = fieldKey(labelled?.[1] ?? row);
    if (key && isSection(key)) {
      section = key;
      seenSection = true;
      const block = headingBlocks[section] ??= [];
      if (block.length) block.push("");
      if (labelled?.[2]) block.push(labelled[2]);
    } else if (key && labelled?.[2]) {
      fields[key] ??= labelled[2];
    } else if (otherHeadings.has(normalizeLabel(row))) {
      section = undefined;
    } else if (section) {
      headingBlocks[section]?.push(row);
    } else if (!seenSection && row && top.length < 10) {
      top.push(row);
    }
  }

  for (const key of Object.keys(headingBlocks) as FieldKey[]) {
    const block = headingBlocks[key]?.join("\n").trim();
    if (block) fields[key] = block;
  }

  const nameLine = top.find((line) => !/^(curriculum vitae|cv|resume|résumé)$/i.test(line));
  if (!fields.name && nameLine && probableName(nameLine)) fields.name = nameLine;
  for (const line of top) {
    fields.email ??= line.match(/[\w.!#$%&'*+/=?^_{}|~-]+@[\w.-]+\.[A-Za-z]{2,}/)?.[0];
    const phone = line.split(/[|·•]/).map((part) => part.trim()).find((part) => {
      const digits = part.replace(/\D/g, "").length;
      return /^\+?[\d(][\d() .-]{7,24}\d$/.test(part) && digits >= 9 && digits <= 15;
    });
    fields.phone ??= phone;
  }

  for (const key of Object.keys(fields) as FieldKey[]) {
    const value = fields[key];
    if (value && value.length > MAX_FIELD_TEXT) delete fields[key];
  }
  return fields;
}
