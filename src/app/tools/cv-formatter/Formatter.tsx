"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { extractFields, MAX_FIELD_TEXT } from "@/lib/cv-formatter/fields";
import type { openTemplate, TemplateSlot } from "@/lib/cv-formatter/word";
import styles from "./formatter.module.css";

const inputs = [
  { kind: "template", label: "Target CV template", accept: ".docx", help: "Word (.docx)" },
  { kind: "cv", label: "Your current CV", accept: ".docx,.pdf,.txt", help: "Word, text-based PDF or plain text" },
] as const;

type FileKind = typeof inputs[number]["kind"];
type Files = Record<FileKind, File | null>;
type Issue = { kind: FileKind; message: string };
type DraftField = TemplateSlot & { suggestion: string; value: string };
type Draft = {
  fileName: string;
  fields: DraftField[];
  source: string;
  exportWord: ReturnType<typeof openTemplate>["exportWord"];
};
const emptyFiles: Files = { template: null, cv: null };

export function Formatter() {
  const form = useRef<HTMLFormElement>(null);
  const reviewHeading = useRef<HTMLHeadingElement>(null);
  const running = useRef(false);
  const [files, setFiles] = useState<Files>(emptyFiles);
  const [draft, setDraft] = useState<Draft | null>(null);
  const [issue, setIssue] = useState<Issue | null>(null);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [downloadIssue, setDownloadIssue] = useState("");

  const hasDraft = draft !== null;
  useEffect(() => {
    if (hasDraft) {
      reviewHeading.current?.focus({ preventScroll: true });
      reviewHeading.current?.scrollIntoView({ block: "start" });
    }
  }, [hasDraft]);

  useEffect(() => {
    if (issue && !busy) {
      const chooser = form.current?.querySelector<HTMLInputElement>("#cv-file-" + issue.kind);
      chooser?.focus();
    }
  }, [issue, busy]);

  function selectFile(kind: FileKind, file: File | null) {
    setFiles((current) => ({ ...current, [kind]: file }));
    setDraft(null);
    setIssue(null);
    setNotice("");
    setDownloadIssue("");
  }

  async function format(sample = false) {
    if (running.current) return;
    running.current = true;
    setBusy(true);
    setIssue(null);
    setDraft(null);
    setDownloadIssue("");
    setNotice("Reading the template and CV…");
    let current: FileKind = "template";
    try {
      let selected = files;
      if (sample) {
        const { sampleFiles } = await import("@/lib/cv-formatter/sample");
        const example = sampleFiles();
        for (const { kind } of inputs) {
          const chooser = form.current?.querySelector<HTMLInputElement>("#cv-file-" + kind);
          if (chooser) {
            const transfer = new DataTransfer();
            transfer.items.add(example[kind]);
            chooser.files = transfer.files;
          }
        }
        selected = example;
        setFiles(example);
      }
      const [{ validateCvFile, readCv }, { openTemplate }] = await Promise.all([
        import("@/lib/cv-formatter/source"),
        import("@/lib/cv-formatter/word"),
      ]);
      const templateFile = selected.template;
      if (!templateFile) throw new Error("Choose the Word template you want to use.");
      const templateIssue = validateCvFile(templateFile, "template");
      if (templateIssue) throw new Error(templateIssue);

      current = "cv";
      const cvFile = selected.cv;
      if (!cvFile) throw new Error("Choose your current CV.");
      const cvIssue = validateCvFile(cvFile, "cv");
      if (cvIssue) throw new Error(cvIssue);

      current = "template";
      const template = openTemplate(await templateFile.arrayBuffer());
      current = "cv";
      const source = await readCv(cvFile);
      const matches = extractFields(source);
      const fields = template.slots.map((slot) => {
        const suggestion = slot.field ? matches[slot.field] ?? "" : "";
        return { ...slot, suggestion, value: suggestion };
      });
      setDraft({ fileName: templateFile.name, fields, source, exportWord: template.exportWord });
      setNotice("Draft ready for review.");
    } catch (error) {
      setIssue({
        kind: current,
        message: error instanceof Error ? error.message : "Choose a fresh copy of the file and try again.",
      });
      setNotice("");
    } finally {
      setBusy(false);
      running.current = false;
    }
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void format();
  }

  function changeField(id: number, value: string) {
    setDraft((current) => current && ({
      ...current,
      fields: current.fields.map((field) => field.id === id ? { ...field, value } : field),
    }));
    setDownloadIssue("");
  }

  function reset() {
    form.current?.reset();
    setFiles(emptyFiles);
    setDraft(null);
    setIssue(null);
    setNotice("");
    setDownloadIssue("");
    form.current?.querySelector<HTMLInputElement>("#cv-file-template")?.focus();
  }

  function download() {
    if (!draft) return;
    setDownloadIssue("");
    try {
      const data = draft.exportWord(draft.fields.map((field) => field.value));
      const blob = new Blob([Uint8Array.from(data)], {
        type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = "formatted-cv.docx";
      document.body.append(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 30_000);
      setNotice("Word download started.");
    } catch {
      setDownloadIssue("The Word draft could not be exported. Your edits are still here. Try downloading again.");
    }
  }

  const matched = draft?.fields.filter(({ suggestion }) => suggestion).length ?? 0;
  const filled = draft?.fields.filter(({ value }) => value.trim()).length ?? 0;

  return (
    <>
      <section className={styles.upload} id="format-cv" aria-labelledby="format-cv-title">
        <h2 className="h3" id="format-cv-title">Format your CV</h2>
        <form ref={form} onSubmit={submit} aria-busy={busy}>
          <fieldset className={styles.fieldset} disabled={busy}>
            <legend className="sr-only">Choose files</legend>
            {inputs.map(({ kind, label, accept, help }) => {
              const id = "cv-file-" + kind;
              const error = issue?.kind === kind ? issue.message : "";
              return (
                <div className={styles.fileField} key={kind}>
                  <label htmlFor={id}>{label}</label>
                  <p id={id + "-help"}>{help} · Up to 10 MB</p>
                  <input
                    id={id}
                    type="file"
                    accept={accept}
                    aria-describedby={id + "-help " + id + "-error"}
                    aria-invalid={!!error}
                    title={files[kind]?.name}
                    onChange={(event) => selectFile(kind, event.target.files?.[0] ?? null)}
                  />
                  <p className={styles.error} id={id + "-error"} role="alert">{error}</p>
                </div>
              );
            })}
            <div className={styles.actions}>
              <button type="submit" className="btn btn-primary">
                {busy ? "Preparing draft…" : "Create Word draft"}
              </button>
              <button type="button" className="btn btn-ghost" onClick={() => void format(true)}>
                Try with sample files
              </button>
            </div>
          </fieldset>
        </form>
        <p className={styles.privateNote}>Your files are processed in your browser. No account needed.</p>
        <p className={styles.status} role="status">{notice}</p>
      </section>

      {draft && (
        <section className={styles.review} aria-labelledby="review-cv-title">
          <header className={styles.reviewHeader}>
            <div>
              <h2 ref={reviewHeading} className="h2" id="review-cv-title" tabIndex={-1}>Review your draft</h2>
              <p className="body">
                {matched} of {draft.fields.length} matched from your CV. Check the suggestions and add any missing details before you download.
              </p>
            </div>
            <button type="button" className="btn btn-ghost" onClick={reset}>Start again</button>
          </header>
          <details className={styles.source}>
            <summary>Read the text from your CV</summary>
            <pre tabIndex={0} aria-label="Text extracted from your CV">{draft.source}</pre>
          </details>
          <div className={styles.reviewFields}>
            {draft.fields.map((field) => {
              const id = "cv-review-" + field.id;
              const changed = field.value !== field.suggestion;
              return (
                <div className={styles.reviewField} data-multiline={field.multiline} key={field.id}>
                  <div className={styles.fieldHeader}>
                    <label htmlFor={id}>{field.label}</label>
                    <span className={styles.fieldStatus} data-filled={!!field.value.trim()} id={id + "-status"}>
                      {field.value.trim() ? changed ? "Edited" : "From your CV" : "Needs your input"}
                    </span>
                  </div>
                  <textarea
                    id={id}
                    aria-describedby={id + "-status"}
                    rows={field.multiline ? 4 : 1}
                    value={field.value}
                    maxLength={MAX_FIELD_TEXT}
                    onChange={(event) => changeField(field.id, event.target.value)}
                  />
                </div>
              );
            })}
          </div>
          <footer className={styles.reviewFooter}>
            <div>
              <p className="body">{filled} of {draft.fields.length} fields have text</p>
              {filled < draft.fields.length && <p className="small">Empty fields stay as they are in {draft.fileName}.</p>}
            </div>
            <button type="button" className="btn btn-primary" onClick={download} disabled={!filled}>
              Download Word draft
            </button>
          </footer>
          <p className={styles.error} role="alert">{downloadIssue}</p>
        </section>
      )}
    </>
  );
}
