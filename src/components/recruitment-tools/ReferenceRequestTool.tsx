"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { dayIndex, displayDay } from "@/lib/recruitment-tools/dates";
import { downloadFile } from "@/lib/recruitment-tools/download";
import { Field, focusResult, Notice } from "./Controls";
import styles from "./tools.module.css";

const empty = { candidate: "", sender: "", role: "", employer: "", start: "", end: "", deadline: "", care: false };
const example = {
  candidate: "Jordan Patel", sender: "Avery at Example Care", role: "Support worker",
  employer: "Example Supported Living", start: "2023-04-01", end: "2025-11-30", deadline: "", care: true,
};

function dateText(value: string) {
  const day = dayIndex(value);
  return day === undefined ? "" : displayDay(day);
}

function drafts(details: typeof empty) {
  const start = dateText(details.start);
  const end = dateText(details.end);
  const dates = start && end ? " The applicant gave " + start + " to " + end + " as their employment dates." : "";
  const due = dateText(details.deadline);
  const dueLine = due ? " If possible, please reply by " + due + "." : "";
  const questions = [
    "1. What was the applicant’s job title and period of employment? Please correct any dates stated above.",
    "2. What were their main work duties?",
    "3. What is your name, job title and relationship to the applicant?",
    ...(details.care ? [
      "4. Please share any factual information relevant to the applicant’s conduct in work with people receiving care.",
      "5. Where you can confirm it, what was the reason their employment ended?",
    ] : []),
  ].join("\n");
  const intro = "We are recruiting " + details.candidate + " for the role of " + details.role
    + ". Could you provide an employment reference for their time at " + details.employer + "?"
    + dates + dueLine;
  return [
    { title: "Request email", text: "Subject: Employment reference for " + details.candidate
      + "\n\nHello,\n\n" + intro + "\n\n" + questions + "\n\nThank you,\n" + details.sender },
    { title: "Reference questions", text: "Applicant: " + details.candidate + "\nPosition applied for: " + details.role + "\nPrevious employer: " + details.employer + "\n\n" + questions },
    { title: "Follow-up email", text: "Subject: Follow-up on reference for " + details.candidate
      + "\n\nHello,\n\nI’m following up on our employment reference request for " + details.candidate
      + ". Could you let me know whether you can reply" + (due ? " by " + due : " this week")
      + "? If someone else handles references, please let me know who to contact.\n\nThank you,\n" + details.sender },
  ];
}

export function ReferenceRequestTool() {
  const [details, setDetails] = useState(empty);
  const [result, setResult] = useState<ReturnType<typeof drafts>>();
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");
  const resultRef = useRef<HTMLElement>(null);

  useEffect(() => { if (result) focusResult(resultRef.current); }, [result]);

  function change(patch: Partial<typeof empty>) {
    setDetails((previous) => ({ ...previous, ...patch }));
    setResult(undefined);
    setError("");
    setStatus("");
  }

  function create(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus("");
    setError("");
    const clean = {
      ...details, candidate: details.candidate.trim(), sender: details.sender.trim(),
      role: details.role.trim(), employer: details.employer.trim(),
    };
    if (!clean.candidate || !clean.sender || !clean.role || !clean.employer) {
      setError("Enter the applicant, role, previous employer and your name.");
      return;
    }
    if (Boolean(clean.start) !== Boolean(clean.end) || (clean.start && clean.start > clean.end)) {
      setError("Enter a valid start and end date, or leave both blank to ask the referee for dates.");
      return;
    }
    setResult(drafts(clean));
  }

  async function copy(text: string) {
    try {
      await navigator.clipboard.writeText(text);
      setStatus("Copied. You can paste the draft into your email.");
    } catch {
      setStatus("Select the draft text to copy it, or download all drafts below.");
    }
  }

  return (
    <div className={styles.panel}>
      <h2 className="h3" id="run-tool">Create your reference request</h2>
      <form className="stack gap-16" onSubmit={create}>
        <div className={styles.editorGrid}>
          <Field label="Applicant name"><input required maxLength={100} value={details.candidate} onChange={(e) => change({ candidate: e.target.value })} /></Field>
          <Field label="Role they applied for"><input required maxLength={100} value={details.role} onChange={(e) => change({ role: e.target.value })} /></Field>
          <Field label="Previous employer"><input required maxLength={120} value={details.employer} onChange={(e) => change({ employer: e.target.value })} /></Field>
          <Field label="Your name or team"><input required maxLength={120} value={details.sender} onChange={(e) => change({ sender: e.target.value })} /></Field>
          <Field label="Employment start date (optional)"><input type="date" value={details.start} onChange={(e) => change({ start: e.target.value })} /></Field>
          <Field label="Employment end date (optional)"><input type="date" value={details.end} onChange={(e) => change({ end: e.target.value })} /></Field>
          <Field label="Reply by (optional)"><input type="date" value={details.deadline} onChange={(e) => change({ deadline: e.target.value })} /></Field>
          <Field label="Questionnaire type">
            <select value={details.care ? "care" : "general"} onChange={(e) => change({ care: e.target.value === "care" })}>
              <option value="general">Employment reference</option>
              <option value="care">Care role reference</option>
            </select>
          </Field>
        </div>
        <div className={styles.actions}>
          <button className="btn btn-primary" type="submit">Generate reference request</button>
          <button className="btn btn-ghost" type="button" onClick={() => change(example)}>Load a sample request</button>
        </div>
      </form>
      <Notice error={error} status={result ? undefined : status} />
      {result && <section className={styles.result} ref={resultRef} tabIndex={-1} aria-labelledby="request-result">
        <h2 id="request-result" className="h3">Your reference drafts</h2>
        <p className="small">Check the names, dates and questions before you send your request.</p>
        {result.map(({ title, text }) => <div className="stack gap-8" key={title}>
          <div className={styles.rowHeader}><h3 className="h4">{title}</h3>
            <button type="button" className="btn btn-ghost" onClick={() => void copy(text)}>Copy {title.toLowerCase()}</button>
          </div>
          <pre className={styles.notes} tabIndex={0}>{text}</pre>
        </div>)}
        <button className="btn btn-primary self-start" type="button" onClick={() => {
          downloadFile("employment-reference-drafts.txt", result.map(({ title, text }) => title + "\n\n" + text).join("\n\n──────────\n\n"), "text/plain;charset=utf-8");
          setStatus("Draft download started.");
        }}>Download all drafts</button>
        <Notice status={status} />
      </section>}
    </div>
  );
}
