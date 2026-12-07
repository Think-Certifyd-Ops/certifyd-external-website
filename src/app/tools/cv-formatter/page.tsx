import Link from "next/link";
import { BreadcrumbSchema } from "@/components/seo/JsonLd";
import { RelatedTools } from "@/components/recruitment-tools/ToolLanding";
import { Faqs } from "@/components/site/Faqs";
import { pageMetadata } from "@/lib/story/metadata";
import { toolPaths } from "@/lib/recruitment-tools/pages";
import { Formatter } from "./Formatter";
import styles from "./formatter.module.css";

const path = toolPaths.cv;
const description = "Put your CV into a different Word template for free. Add a Word, PDF or text CV, review the matched details and download an editable Word draft.";

export const metadata = pageMetadata("Free CV Formatter for Word Templates", description, path);

const faqs = [
  {
    q: "How do I put my existing CV into a new template?",
    a: "Choose the editable Word template you want to use, then add your existing CV. Create a draft, review the matched fields and download the result as an editable Word document.",
  },
  {
    q: "Can I convert a PDF CV into a Word template?",
    a: "Yes. Use a PDF with selectable text as the source CV. Add the Word template you want to use and download the result as a .docx file. Use a Word or text copy if the source PDF is a scan or image.",
  },
  {
    q: "Can I use a PDF or an old Word file as the template?",
    a: "Use an editable .docx file as the destination template. Open an old .doc file in Word and save a .docx copy. For a PDF template, ask for an editable copy or convert the PDF to Word, then check the layout and field labels before using it.",
  },
  {
    q: "Which file types and sizes does the CV formatter accept?",
    a: "The template must be .docx. The existing CV can be .docx, .txt or a PDF with selectable text. Each file can be up to 10 MB. The tool can read PDFs up to 30 pages.",
  },
  {
    q: "Will the formatter keep tables, headings and styling?",
    a: "The tool writes matched text into a copy of your Word template. Existing table cells, paragraph styles and page settings are carried over. Open the draft in Word to review the layout, especially when a longer section pushes content onto a new page.",
  },
  {
    q: "Why didn’t some fields come across?",
    a: "A field may be unclear, appear under an unusual heading or need information that is missing from your source CV. Review the extracted text and edit any fields the tool found. If a field is missing from the review entirely, add a placeholder such as {{Full name}} or {{Work history}} to an editable copy of your template and try again.",
  },
  {
    q: "Does the formatter rewrite my CV or give it an ATS score?",
    a: "It uses text from your existing CV and any edits you make. The finished layout follows your template. If a hiring portal requests a specific file type or format, check the draft against those instructions before submitting.",
  },
  {
    q: "Can I use the formatter for a résumé or an organisation’s application template?",
    a: "Yes. Use the same flow for an existing résumé and an editable Word template with fields that also appear in your résumé. Review anything the destination asks for that your résumé does not cover.",
  },
  {
    q: "Is this CV formatter free and where are my files processed?",
    a: "It is free. The tool reads your files and creates the document in your browser. You can try the sample files or use your own and download the result without an account.",
  },
];

const fields = [
  ["Contact details", "Name, email address, phone and location when present."],
  ["Profile and skills", "Personal statements, summaries and skills sections."],
  ["Work history", "The role, employer and description text supplied in your CV."],
  ["Education and training", "Qualifications, training and certifications under recognised headings."],
];

export default function CvFormatterPage() {
  return (
    <div className="cd page">
      <BreadcrumbSchema items={[
        { name: "Home", href: "/" },
        { name: "Tools", href: "/tools/" },
        { name: "CV formatter", href: path },
      ]} />
      <section className={styles.hero} aria-labelledby="cv-heading">
        <div className="wrap">
          <nav className="crumbs" aria-label="Breadcrumb">
            <Link href="/tools/">Tools</Link>
            <span aria-hidden="true">/</span>
            <span aria-current="page">CV formatter</span>
          </nav>
          <div className={styles.heroGrid}>
            <div className="stack gap-20">
              <p className="eyebrow">Free CV template formatter</p>
              <h1 className="h1" id="cv-heading">Put your CV into a new template</h1>
              <p className="lead">Add your existing CV and the Word template you want to use. Certifyd fills the fields it can match, ready for you to review and download.</p>
              <a className="btn btn-ghost self-start" href="#cv-how">See how it works</a>
            </div>
            <Formatter />
          </div>
        </div>
      </section>

      <section className="section on-white" id="cv-how" aria-labelledby="cv-how-title">
        <div className="wrap stack gap-32">
          <h2 className="h2" id="cv-how-title">How to reformat a CV in Word</h2>
          <ol className={styles.steps}>
            <li>
              <h3 className="h3">Choose the new Word template</h3>
              <p className="body">Use the format you were given or choose your own. Look for an editable .docx with labelled fields, empty cells or placeholders where your information should go.</p>
            </li>
            <li>
              <h3 className="h3">Add your existing CV</h3>
              <p className="body">Choose a Word, searchable PDF or plain text copy. The formatter reads the content and suggests what belongs in each field.</p>
            </li>
            <li>
              <h3 className="h3">Review and download the draft</h3>
              <p className="body">Correct suggestions and fill gaps. Download the editable Word file and check the page breaks and any organisation-specific instructions.</p>
            </li>
          </ol>
        </div>
      </section>

      <section className="section-tight" aria-labelledby="cv-fields">
        <div className="wrap stack gap-24">
          <h2 className="h2" id="cv-fields">What can carry over from your CV?</h2>
          <div className="grid-2">
            {fields.map(([title, description]) => <div className="card-flat pad stack gap-8" key={title}>
              <h3 className="h3">{title}</h3><p className="body">{description}</p>
            </div>)}
          </div>
          <div className="card-flat pad stack gap-12">
            <h3 className="h3">Prepare a Word template for automatic filling</h3>
            <p className="body">Label each field with the information you want. For example, use <code>{"{{Full name}}"}</code> in a contact cell and <code>{"{{Employment history}}"}</code> where work history should appear. Save the template as .docx, then load it with a copy of the CV.</p>
            <p className="body">If your old CV uses years without months, check the dates before transferring them. The employment history checker can give you a timeline to review.</p>
            <Link href={toolPaths.employment} className="btn btn-secondary self-start">Check employment dates</Link>
          </div>
        </div>
      </section>

      <Faqs title="Questions about reformatting a CV" items={faqs} />

      <section className="section-tight on-ink" aria-labelledby="cv-team">
        <div className="wrap stack gap-20">
          <h2 className="h2" id="cv-team">Do you handle CVs for a team?</h2>
          <p className="lead">Turn existing CVs and application emails into a queue your team can review and follow up.</p>
          <Link href="/solutions/email-cv-intake/" className="btn btn-secondary self-start">See CV intake for hiring teams</Link>
        </div>
      </section>
      <RelatedTools tools={["employment", "request", "coverage"]} />
    </div>
  );
}
