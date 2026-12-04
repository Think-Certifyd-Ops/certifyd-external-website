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
  availability: ["availability", "work availability"],
} as const;

export type FieldKey = keyof typeof fieldNames;
const sectionKeys = new Set<FieldKey>([
  "profile", "experience", "education", "qualifications", "skills", "training", "references", "languages", "availability",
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

const contactHeadings = new Set([
  "contact", "contact details", "contact information", "personal details", "personal information",
]);

const mixedHeadings = new Set([
  "skills and training", "training and skills", "training and qualifications", "qualifications and training",
  "skills and qualifications", "qualifications and skills",
]);

const otherHeadings = new Set([
  "additional information", "achievements", "awards", "hobbies", "interests",
  "hobbies and interests", "projects", "volunteering", "volunteer experience",
  "publications", "professional registration", "checks", "compliance",
]);

const checksLabel = /^(?:right to work|dbs|background checks?|compliance checks?)\b/;
const contactSeparator = /\s*(?:\||\u00b7|\u2022)\s*/;
const emailPattern = /[\w.!#$%&'*+/=?^_{}|~-]+@[\w.-]+\.[A-Za-z]{2,}/;

function sourceKey(label: string): FieldKey | undefined {
  const normalized = normalizeLabel(label.replace(/\s*\([^)]*\)\s*$/, ""))
    .replace(/^(?:fictional|sample|example|test)\s+/, "")
    .replace(/\s+(?:completed|undertaken)$/, "");
  if (/^(?:references|referees) (?:for|on)\b/.test(normalized)) return "references";
  return aliases.get(normalized);
}

function labelledLine(value: string) {
  return /^([^:]{2,70}):\s*(.*)$/.exec(value);
}

function probableName(value: string) {
  if (/^(?:curriculum vitae|cv|resume|résumé|candidate|applicant|professional|personal|support|care|registered|senior|junior|experienced|adult|fictional|sample|test|demonstration|example)\b/i.test(value)) {
    return false;
  }
  const name = value.replace(/^(Ms|Miss|Mrs|Mr|Dr)\.?\s+/i, "");
  return /^[\p{Lu}][\p{L}.'’-]*(?:\s+(?:[\p{Lu}][\p{L}.'’-]*|(?:da|de|del|der|di|la|van|von))){1,5}$/u.test(name);
}

function phoneValue(value: string) {
  const digits = value.replace(/\D/g, "").length;
  if (/^\+?[\d(][\d() .-]{7,24}\d$/.test(value) && digits >= 9 && digits <= 15) {
    return value;
  }
}

function extractContact(
  rows: string[],
  fields: Partial<Record<FieldKey, string>>,
) {
  const firstContact = rows.findIndex((row) => emailPattern.test(row) || row.split(contactSeparator).some(phoneValue));
  // Limit name inference to the first few lines above the applicant's contact details.
  const nameLines = rows.slice(0, firstContact < 0 ? 5 : Math.min(firstContact + 1, 8));
  let email: string | undefined;
  let phone: string | undefined;

  for (const row of rows) {
    for (const part of row.split(contactSeparator)) {
      const labelled = labelledLine(part);
      const key = labelled && sourceKey(labelled[1]);
      const value = (labelled?.[2] ?? part).trim();

      if (key === "email") {
        const address = value.match(emailPattern)?.[0];
        if (address) fields.email ??= address;
      } else if (key === "phone") {
        const number = phoneValue(value);
        if (number) fields.phone ??= number;
      } else if (key && !isSection(key) && value) {
        fields[key] ??= value;
      } else if (!key) {
        email ??= part.match(emailPattern)?.[0];
        phone ??= phoneValue(part.trim());
      }
    }
  }

  const inferredName = nameLines.map((line) => line.split(contactSeparator)[0].trim()).find(probableName);
  if (inferredName) fields.name ??= inferredName;
  if (email) fields.email ??= email;
  if (phone) fields.phone ??= phone;
}

export function extractFields(text: string): Partial<Record<FieldKey, string>> {
  const rows = text.split(/\r?\n/).map((line) => line.trim());
  const fields: Partial<Record<FieldKey, string>> = {};
  const headingBlocks = new Map<FieldKey, string[]>();
  const header: string[] = [];
  let section: FieldKey | undefined;
  let inHeader = true;
  let inAvailabilityAndChecks = false;

  function begin(key: FieldKey, value = "") {
    section = key;
    inHeader = false;
    const block = headingBlocks.get(key) ?? [];
    if (block.length && block[block.length - 1]) block.push("");
    if (value) block.push(value);
    headingBlocks.set(key, block);
  }

  for (const row of rows) {
    const labelled = labelledLine(row);
    const label = normalizeLabel(labelled?.[1] ?? row);
    const key = sourceKey(labelled?.[1] ?? row);

    if (key && isSection(key)) {
      inAvailabilityAndChecks = false;
      begin(key, labelled?.[2]);
    } else if (label === "availability and checks" || label === "availability and compliance") {
      inHeader = false;
      inAvailabilityAndChecks = true;
      section = undefined;
      if (labelled?.[2] && /^(?:available\b|notice period\b)/i.test(labelled[2])) {
        begin("availability", labelled[2]);
      }
    } else if ((section === "availability" || inAvailabilityAndChecks) && checksLabel.test(label)) {
      section = undefined;
      inAvailabilityAndChecks = false;
    } else if (inAvailabilityAndChecks && !section && /^(?:available\b|notice period\b)/i.test(row)) {
      begin("availability", row);
    } else if (mixedHeadings.has(label) || otherHeadings.has(label) || contactHeadings.has(label)) {
      if (!contactHeadings.has(label)) inHeader = false;
      inAvailabilityAndChecks = false;
      section = undefined;
    } else if (section) {
      headingBlocks.get(section)?.push(row);
    } else if (inHeader && row && header.length < 16) {
      header.push(row);
    }
  }

  for (const [key, lines] of headingBlocks) {
    const value = lines.join("\n").trim();
    if (value) fields[key] = value;
  }
  extractContact(header, fields);

  for (const key of Object.keys(fields) as FieldKey[]) {
    const value = fields[key];
    if (value && value.length > MAX_FIELD_TEXT) delete fields[key];
  }
  return fields;
}
