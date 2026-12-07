import { strToU8, zipSync } from "fflate";
import { DOCX_MIME } from "./word";

export function sampleFiles() {
  const template = zipSync({
    "[Content_Types].xml": strToU8(
      '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">'
      + '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>'
      + '<Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>'
      + '</Types>',
    ),
    "_rels/.rels": strToU8(
      '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'
      + '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>'
      + '</Relationships>',
    ),
    "word/document.xml": strToU8(
      '<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>'
      + '<w:p><w:r><w:rPr><w:b/><w:sz w:val="34"/></w:rPr><w:t>Project coordinator CV</w:t></w:r></w:p>'
      + '<w:p><w:r><w:t>Candidate name: {{Full name}}</w:t></w:r></w:p>'
      + '<w:p><w:r><w:t>Email address: __________</w:t></w:r></w:p>'
      + '<w:p><w:r><w:t>Telephone:</w:t></w:r></w:p>'
      + '<w:p><w:r><w:rPr><w:b/></w:rPr><w:t>Personal profile</w:t></w:r></w:p><w:p/>'
      + '<w:p><w:r><w:rPr><w:b/></w:rPr><w:t>Employment history</w:t></w:r></w:p><w:p/>'
      + '<w:p><w:r><w:rPr><w:b/></w:rPr><w:t>Training</w:t></w:r></w:p><w:p/>'
      + '<w:p><w:r><w:t>Availability: {{Availability}}</w:t></w:r></w:p>'
      + '<w:sectPr><w:pgSz w:w="11906" w:h="16838"/></w:sectPr></w:body></w:document>',
    ),
  });
  const original = [
    "Sam Morgan",
    "sam.morgan@example.com | 07700 900143",
    "",
    "Profile",
    "Project coordinator with experience organising schedules, tracking actions and keeping teams informed.",
    "",
    "Work history",
    "Project Coordinator | Example Studio | June 2022 to present",
    "Coordinated project schedules and prepared weekly progress updates for the team.",
    "",
    "Training",
    "Project planning, 2025",
    "Spreadsheet reporting, 2025",
  ].join("\n");
  return {
    template: new File([Uint8Array.from(template)], "sample-cv-template.docx", { type: DOCX_MIME }),
    cv: new File([original], "sample-cv.txt", { type: "text/plain" }),
  };
}
