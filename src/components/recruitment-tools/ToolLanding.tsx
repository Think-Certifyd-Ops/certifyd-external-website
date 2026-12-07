import Link from "next/link";
import type { ReactNode } from "react";
import { BreadcrumbSchema } from "@/components/seo/JsonLd";
import { ContactButton, DemoButton } from "@/components/site/Buttons";
import { Faqs } from "@/components/site/Faqs";
import { toolPages, toolPaths, type ToolKey } from "@/lib/recruitment-tools/pages";
import styles from "./tools.module.css";

export function RelatedTools({ tools }: { tools: (keyof typeof toolPaths)[] }) {
  return (
    <section className="section-tight on-white" aria-labelledby="related-free-tools">
      <div className="wrap stack gap-20">
        <h2 className="h3" id="related-free-tools">Other free tools</h2>
        <div className="grid-3">
          {tools.map((key) => <Link key={key} href={toolPaths[key]} className={styles.linkCard}>
            <strong>{key === "cv" ? "CV template formatter" : toolPages[key].label}</strong>
          </Link>)}
        </div>
      </div>
    </section>
  );
}

export function ToolLanding({ name, children, guide }: { name: ToolKey; children: ReactNode; guide?: ReactNode }) {
  const page = toolPages[name];
  return (
    <article className="cd page">
      <BreadcrumbSchema items={[
        { name: "Home", href: "/" },
        { name: "Tools", href: "/tools/" },
        { name: page.label, href: toolPaths[name] },
      ]} />
      <header className={styles.hero}>
        <div className="wrap stack gap-24">
          <nav className="crumbs" aria-label="Breadcrumb">
            <Link href="/tools/">Tools</Link>
            <span aria-hidden="true">/</span>
            <span aria-current="page">{page.label}</span>
          </nav>
          <div className={styles.heroGrid}>
            <div className="stack gap-20">
              <h1 className="h1">{page.headline}</h1>
              <p className="lead">{page.lead}</p>
              <div className="btn-row">
                <a className="btn btn-primary" href="#tool">{page.action}</a>
                <a className="btn btn-ghost" href="#how">How it works</a>
              </div>
            </div>
            <aside className={"stack gap-12 " + styles.example} aria-label={page.exampleTitle}>
              <h2 className="h4">{page.exampleTitle}</h2>
              <dl>{page.example.map(([label, detail]) => <div key={label}><dt>{label}</dt><dd>{detail}</dd></div>)}</dl>
            </aside>
          </div>
        </div>
      </header>

      <section className={"on-white " + styles.workspace} id="tool" aria-labelledby="run-tool">
        <div className="wrap stack gap-12">
          {children}
          <p className="small">Free to use. Your entries are processed in your browser.</p>
        </div>
      </section>

      <section className="section" id="how" aria-labelledby="how-title">
        <div className="wrap stack gap-24">
          <h2 className="h2" id="how-title">{page.howTitle}</h2>
          <div className="grid-3">
            {page.how.map(([title, body]) => <section key={title} className="card-flat pad stack gap-8">
              <h3 className="h3">{title}</h3><p className="body">{body}</p>
            </section>)}
          </div>
        </div>
      </section>

      {guide}
      <Faqs title={page.faqTitle} items={page.faqs} />

      <section className="section-tight on-white" id="sources" aria-labelledby="tool-sources-title">
        <div className="wrap stack gap-12">
          <h2 className="h3" id="tool-sources-title">Guidance and sources</h2>
          <ul className={styles.sourceList}>
            {page.sources.map(({ label, href }) => <li key={href}><a href={href}>{label}</a></li>)}
          </ul>
        </div>
      </section>

      <section className="section-tight on-ink" aria-labelledby="tool-team-title">
        <div className={"wrap " + styles.close}>
          <div className="stack gap-12">
            <h2 className="h2" id="tool-team-title">{page.close.title}</h2>
            <p className="lead">{page.close.body}</p>
            <Link href={page.close.href}>{page.close.label}</Link>
          </div>
          <div className="btn-row">
            <ContactButton label={page.close.action} />
            <DemoButton label="Book a walkthrough" />
          </div>
        </div>
      </section>

      <RelatedTools tools={page.related} />
    </article>
  );
}
