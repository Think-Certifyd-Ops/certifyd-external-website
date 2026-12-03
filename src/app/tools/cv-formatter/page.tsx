import Link from "next/link";
import { BreadcrumbSchema } from "@/components/seo/JsonLd";
import { Faqs } from "@/components/site/Faqs";
import { pageMetadata } from "@/lib/story/metadata";
import { Formatter } from "./Formatter";
import styles from "./formatter.module.css";

const path = "/tools/cv-formatter/";
const description = "Reformat your CV into an employer’s Word template. Upload a Word, PDF or text CV, review suggested fields and download an editable Word draft for free.";

export const metadata = pageMetadata("Free CV Template Formatter", description, path);

const faqs = [
  {
    q: "Can I put my CV into a care home or recruitment agency template?",
    a: "Yes. Use their blank Word (.docx) CV template and a copy of your existing CV. The formatter looks for fields such as name, contact details, work history and training, then puts matching text into a draft you can review.",
  },
  {
    q: "Which file types can I use?",
    a: "Use a Word (.docx) file for the employer’s template. Your CV can be a .docx, .txt or a PDF with selectable text. Each file can be up to 10 MB. For a scanned PDF or a photo of your CV, use a Word or text version instead.",
  },
  {
    q: "What if the formatter can’t find a field?",
    a: "You can type missing information into detected fields during review. If you can edit the Word template, mark a field with a placeholder such as {{Full name}} or {{Work history}} and try again. You can also finish any other edits in Word.",
  },
  {
    q: "Will it change the layout or rewrite my CV?",
    a: "It fills the detected fields in a copy of the original Word template. It uses text from your CV and your edits. Longer answers can move content onto a new page, so open the draft in Word to check the layout before sending it.",
  },
  {
    q: "Where are my files processed?",
    a: "The formatter reads both files in your browser and creates the Word draft on your device. There’s no account or file upload to Certifyd’s servers.",
  },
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
              <h1 className="h1" id="cv-heading">Put your CV into the employer’s template</h1>
              <p className="lead">Reformat a CV for a care home or recruitment agency. Add their Word template and your CV. Check the details Certifyd matched, then download your Word draft.</p>
            </div>
            <Formatter />
          </div>
        </div>
      </section>

      <section className="section on-white" aria-labelledby="cv-how">
        <div className="wrap stack gap-32">
          <h2 className="h2" id="cv-how">How to put your CV into a different format</h2>
          <ol className={styles.steps}>
            <li>
              <h3 className="h3">Choose the employer’s Word template</h3>
              <p className="body">Use the blank CV form they sent you. Look for a Word document with labelled spaces for details such as employment history and training.</p>
            </li>
            <li>
              <h3 className="h3">Add your existing CV</h3>
              <p className="body">Pick a Word, text-based PDF or plain text copy. The formatter looks for matching details in your source CV.</p>
            </li>
            <li>
              <h3 className="h3">Check and download the Word draft</h3>
              <p className="body">Correct any matches, add missing information and check the layout in Word before you send the file to the employer.</p>
            </li>
          </ol>
        </div>
      </section>

      <Faqs title="Questions about reformatting your CV" items={faqs} />

      <section className="section-tight on-ink" aria-labelledby="cv-team">
        <div className="wrap stack gap-20">
          <h2 className="h2" id="cv-team">Do you receive CVs for your team?</h2>
          <p className="lead">Turn applications from your recruitment inbox into a queue your team can review and follow up.</p>
          <Link href="/solutions/email-cv-intake/" className="btn btn-secondary self-start">See CV intake for hiring teams</Link>
        </div>
      </section>
    </div>
  );
}
