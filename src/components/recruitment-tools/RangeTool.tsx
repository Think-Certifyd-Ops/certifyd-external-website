"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { coverage, dayIndex, displayDay, displayMonth, displayRange, monthIndex, type Interval } from "@/lib/recruitment-tools/dates";
import { downloadCsv } from "@/lib/recruitment-tools/download";
import { Field, focusResult, Notice } from "./Controls";
import styles from "./tools.module.css";

type Row = {
  id: number;
  label: string;
  start: string;
  end: string;
  ongoing: boolean;
  returned: boolean;
  source: string;
};

function emptyRow(id: number): Row {
  return { id, label: "", start: "", end: "", ongoing: false, returned: true, source: "" };
}

const JOB_SAMPLE = [
  { ...emptyRow(1), label: "Stock assistant · Birch Lane", start: "2022-09", end: "2023-11" },
  { ...emptyRow(2), label: "Team leader · North Street", start: "2024-03", end: "2025-10" },
];
const REF_SAMPLE = [
  { ...emptyRow(1), label: "First employer", start: "2023-01-01", end: "2024-06-30" },
  { ...emptyRow(2), label: "Second employer", start: "2024-09-01", end: "2025-12-31" },
];

type Result = ReturnType<typeof coverage> & { unknown: number; waiting: number; window: Interval };

export function RangeTool({ mode }: { mode: "employment" | "reference" }) {
  const references = mode === "reference";
  const parse = references ? dayIndex : monthIndex;
  const format = references ? displayDay : displayMonth;
  const unit = references ? "days" : "months";
  const [rows, setRows] = useState<Row[]>([emptyRow(1)]);
  const nextId = useRef(2);
  const [windowStart, setWindowStart] = useState("");
  const [windowEnd, setWindowEnd] = useState("");
  const [source, setSource] = useState("");
  const [result, setResult] = useState<Result>();
  const [error, setError] = useState("");
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);
  const results = useRef<HTMLElement>(null);

  useEffect(() => {
    if (result) focusResult(results.current);
  }, [result]);

  function edited() {
    setResult(undefined);
    setError("");
    setStatus("");
  }

  function change(id: number, patch: Partial<Row>) {
    setRows((current) => current.map((row) => row.id === id ? { ...row, ...patch } : row));
    edited();
  }

  function sample() {
    edited();
    setRows(references ? REF_SAMPLE : JOB_SAMPLE);
    setSource("");
    nextId.current = 3;
    if (references) {
      setWindowStart("2023-01-01");
      setWindowEnd("2025-12-31");
    }
    setStatus("Sample dates loaded. Run the check to see the result.");
  }

  async function addCv(file?: File) {
    if (!file) return;
    setBusy(true);
    edited();
    setStatus("Reading the CV in your browser…");
    try {
      const [{ readCv, validateCvFile }, { editableEmployment }] = await Promise.all([
        import("@/lib/cv-formatter/source"),
        import("@/lib/recruitment-tools/employment"),
      ]);
      const issue = validateCvFile(file, "cv");
      if (issue) throw new Error(issue);
      const { entries, source } = editableEmployment(await readCv(file));
      setSource(source);
      if (entries.length) {
        setRows(entries.map(({ role, ...entry }, index) => ({
          ...entry, id: index + 1, label: role, returned: true,
        })));
        nextId.current = entries.length + 1;
        setStatus("CV dates added. Check them against the source and fill in missing months.");
      } else {
        setStatus("Add the dates below. We couldn’t read a dated employment entry from this CV.");
      }
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Choose a Word, text PDF or plain text CV, or enter dates below.");
      setStatus("");
    } finally {
      setBusy(false);
    }
  }

  function run(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    edited();
    const intervals: Interval[] = [];
    let unknown = 0;
    let waiting = 0;
    const thisMonth = new Date().toISOString().slice(0, 7);
    for (const row of rows) {
      if (!row.label.trim() && !row.start && !row.end && !row.ongoing && !row.source) continue;
      if (references && !row.returned) {
        waiting += 1;
        continue;
      }
      const start = parse(row.start);
      const end = parse(!references && row.ongoing ? thisMonth : row.end);
      if (start === undefined || end === undefined || end < start) {
        unknown += 1;
      } else {
        intervals.push({ start, end });
      }
    }
    if (!references && intervals.length < 1) {
      setError("Add at least one entry with a start and end month. For a current role, select Ongoing.");
      return;
    }
    const start = references ? parse(windowStart) : Math.min(...intervals.map((item) => item.start));
    const end = references ? parse(windowEnd) : Math.max(...intervals.map((item) => item.end));
    if (start === undefined || end === undefined || end < start) {
      setError("Set a review period with an end date on or after the start date.");
      return;
    }
    const window = { start, end };
    setResult({ ...coverage(window, intervals), window, unknown, waiting });
  }

  function download() {
    if (!result) return;
    downloadCsv(references ? "reference-coverage.csv" : "employment-history.csv", [
      ["Type", "Description", "From", "To", "Source or status"],
      ...rows.filter((row) => row.label || row.start || row.end || row.ongoing || row.source).map((row) => [
        references ? "Reference" : "Employment", row.label, row.start,
        !references && row.ongoing ? "Ongoing" : row.end,
        references ? (row.returned ? "Received" : "Awaiting reply") : row.source,
      ]),
      ["Review period", result.covered + " of " + result.total + " " + unit + " covered", format(result.window.start), format(result.window.end), ""],
      ...result.gaps.map((range) => ["Follow up", references ? "No returned reference dates" : "No entry for these months", format(range.start), format(range.end), references
        ? "Ask the referee which dates they can confirm."
        : "Can you confirm what you were doing during " + displayRange(range, format) + "?"]),
    ]);
    setStatus("CSV download started.");
  }

  return (
    <div className={styles.panel}>
      <form className="stack gap-16" onSubmit={run} aria-busy={busy}>
        <h2 className="h3" id="run-tool">{references ? "Enter the dates covered by references" : "Add jobs and dates"}</h2>
        <div className={styles.actions}>
          {!references && (
            <Field label="Read dates from a CV" hint="Word, searchable PDF or plain text. Up to 10 MB.">
              <input type="file" accept=".docx,.pdf,.txt" disabled={busy} onChange={(event) => {
                const file = event.target.files?.[0];
                event.target.value = "";
                void addCv(file);
              }} />
            </Field>
          )}
          <button type="button" className="btn btn-ghost" onClick={sample} disabled={busy}>Load sample dates</button>
        </div>
        {references && (
          <fieldset className="stack gap-8">
            <legend>Review period</legend>
            <div className={styles.editorGrid}>
              <Field label="Review start date"><input type="date" required value={windowStart} onChange={(event) => { setWindowStart(event.target.value); edited(); }} /></Field>
              <Field label="Review end date"><input type="date" required value={windowEnd} onChange={(event) => { setWindowEnd(event.target.value); edited(); }} /></Field>
            </div>
          </fieldset>
        )}
        {source && <details><summary>Read the extracted employment section</summary><pre className={styles.notes} tabIndex={0}>{source}</pre></details>}
        <fieldset className={styles.rows} disabled={busy}>
          <legend>{references ? "Reference periods" : "Employment periods"}</legend>
          {rows.map((row, index) => (
            <div key={row.id} className={styles.row}>
              <div className={styles.rowHeader}>
                <strong>{references ? "Reference" : "Entry"} {index + 1}</strong>
                {rows.length > 1 && <button className={"btn btn-ghost " + styles.remove} type="button" aria-label={"Remove " + (references ? "reference " : "entry ") + (index + 1)} onClick={() => { setRows(rows.filter((item) => item.id !== row.id)); edited(); }}>Remove</button>}
              </div>
              <Field label={references ? "Employer or referee label" : "Role or employer"}>
                <input maxLength={180} value={row.label} onChange={(event) => change(row.id, { label: event.target.value })} />
              </Field>
              <div className={styles.editorGrid}>
                <Field label={references ? "Covered from" : "Start month"}>
                  <input type={references ? "date" : "month"} placeholder={references ? undefined : "YYYY-MM"} value={row.start} onChange={(event) => change(row.id, { start: event.target.value })} />
                </Field>
                <Field label={references ? "Covered to" : "End month"}>
                  <input type={references ? "date" : "month"} placeholder={references ? undefined : "YYYY-MM"} value={row.end} disabled={!references && row.ongoing} onChange={(event) => change(row.id, { end: event.target.value })} />
                </Field>
              </div>
              <label className={styles.check}>
                <input type="checkbox" checked={references ? row.returned : row.ongoing}
                  onChange={(event) => change(row.id, references ? { returned: event.target.checked } : { ongoing: event.target.checked })} />
                {references ? "Reference received" : "Ongoing"}
              </label>
              {row.source && <small className="small">CV text · {row.source}</small>}
            </div>
          ))}
        </fieldset>
        <div className={styles.actions}>
          <button className="btn btn-primary" type="submit" disabled={busy}>{references ? "Calculate reference coverage" : "Check employment gaps"}</button>
          <button className="btn btn-secondary" type="button" disabled={busy || rows.length >= 40} onClick={() => {
            const id = nextId.current++;
            setRows([...rows, emptyRow(id)]);
            edited();
          }}>{references ? "Add a reference" : "Add a job"}</button>
        </div>
      </form>
      <Notice error={error} status={result ? undefined : status} />
      {result && (
        <section className={styles.result} aria-labelledby="range-result" tabIndex={-1} ref={results}>
          <h2 className="h3" id="range-result">{references ? "Reference coverage" : "Employment timeline review"}</h2>
          <p>{result.covered} of {result.total} {unit} covered between {displayRange(result.window, format)}.</p>
          {result.unknown > 0 && <p className={styles.toolTone}>{result.unknown} {result.unknown === 1 ? "entry needs" : "entries need"} complete dates. Check these before relying on the gaps shown below.</p>}
          {result.waiting > 0 && <p className="small">{result.waiting} {result.waiting === 1 ? "reference is" : "references are"} awaiting a reply. Coverage uses the dates entered for returned references.</p>}
          {result.gaps.length ? (
            <>
              <h3 className="h4">{references ? "Dates to follow up" : "Months to clarify"}</h3>
              <ul className={styles.resultList}>{result.gaps.map((range) => <li key={range.start}>{displayRange(range, format)}</li>)}</ul>
            </>
          ) : <p>The entered dates cover the full period shown.</p>}
          {!references && result.overlaps.length > 0 && (
            <details><summary>Overlapping roles</summary><ul className={styles.resultList}>
              {result.overlaps.map((range, index) => <li key={index}>{displayRange(range, format)}</li>)}
            </ul></details>
          )}
          <button className="btn btn-primary self-start" type="button" onClick={download}>Download {references ? "coverage report" : "employment timeline"} CSV</button>
          <Notice status={status} />
        </section>
      )}
    </div>
  );
}
