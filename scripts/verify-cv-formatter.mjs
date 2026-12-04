import assert from "node:assert/strict";

import { extractFields } from "../src/lib/cv-formatter/fields.ts";

const fields = extractFields([
  "SAMPLE CV — for a recruitment walkthrough only 1",
  "DEMONSTRATION CV · FICTIONAL EXPERIENCE",
  "",
  "Maya Osman",
  "Adult Support Worker",
  "Email: maya@example.test | Phone (test): 07700 900111",
  "Address (fictional): 24 Example Road, Bristol",
  "",
  "PROFILE",
  "Experienced in residential support.",
  "",
  "EMPLOYMENT HISTORY",
  "Support Worker · Hillview Care",
  "2023–2025",
  "Supported daily routines.",
  "",
  "SKILLS AND TRAINING",
  "Skills: Dementia awareness and",
  "record keeping.",
  "Fictional qualifications: Level 2 Diploma in Adult Care.",
  "Fictional training completed: Safeguarding Adults and",
  "Moving and Handling.",
  "",
  "AVAILABILITY AND CHECKS",
  "Available for 30 hours per week, including some evenings.",
  "Notice period: two weeks.",
  "Right-to-work and DBS evidence: to be reviewed.",
  "",
  "REFERENCES FOR THIS TEST",
  "Ari Shepherd · Hillview Care",
  "Email: referee@example.test",
].join("\n"));

assert.equal(fields.name, "Maya Osman");
assert.equal(fields.email, "maya@example.test");
assert.equal(fields.phone, "07700 900111");
assert.equal(fields.address, "24 Example Road, Bristol");
assert.equal(fields.profile, "Experienced in residential support.");
assert.equal(fields.experience, "Support Worker · Hillview Care\n2023–2025\nSupported daily routines.");
assert.equal(fields.skills, "Dementia awareness and\nrecord keeping.");
assert.equal(fields.qualifications, "Level 2 Diploma in Adult Care.");
assert.equal(fields.training, "Safeguarding Adults and\nMoving and Handling.");
assert.equal(fields.availability, "Available for 30 hours per week, including some evenings.\nNotice period: two weeks.");
assert.equal(fields.references, "Ari Shepherd · Hillview Care\nEmail: referee@example.test");

const plain = extractFields("Joan van der Linde\njoan@example.test | +44 7700 900222\nWork experience\nWorked with customers.\nTraining\nFirst aid.");
assert.equal(plain.name, "Joan van der Linde");
assert.equal(plain.email, "joan@example.test");
assert.equal(plain.phone, "+44 7700 900222");
assert.equal(plain.experience, "Worked with customers.");
assert.equal(plain.training, "First aid.");

const unnamed = extractFields("CV · Support Worker\nSUMMARY\nCare worker.\nREFERENCES\nContact: referee@example.test\nTelephone: 07700 900333");
assert.equal(unnamed.name, undefined);
assert.equal(unnamed.email, undefined);
assert.equal(unnamed.phone, undefined);
assert.equal(unnamed.availability, undefined);

console.log("CV field matching regression checks passed.");
