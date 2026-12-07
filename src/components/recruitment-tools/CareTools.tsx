"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { dayIndex } from "@/lib/recruitment-tools/dates";
import { downloadCsv } from "@/lib/recruitment-tools/download";
import { inductionTasks, roles, settings, staffFileTasks, type CareRole, type CareSetting, type PlanItem } from "@/lib/recruitment-tools/care";
import { Field, focusResult, Notice } from "./Controls";
import styles from "./tools.module.css";

function CareFields({ role, setting, onRole, onSetting }: {
  role: CareRole;
  setting: CareSetting;
  onRole: (value: CareRole) => void;
  onSetting: (value: CareSetting) => void;
}) {
  return (
    <>
      <Field label="Role"><select value={role} onChange={(e) => onRole(e.target.value as CareRole)}>
        {roles.map((option) => <option key={option}>{option}</option>)}
      </select></Field>
      <Field label="Care setting"><select value={setting} onChange={(e) => onSetting(e.target.value as CareSetting)}>
        {settings.map((option) => <option key={option}>{option}</option>)}
      </select></Field>
    </>
  );
}

const statuses = ["To check", "Requested", "Received", "Reviewed", "Not applicable"];

export function StaffFileTool() {
  const [role, setRole] = useState<CareRole>("Care assistant");
  const [setting, setSetting] = useState<CareSetting>("Care home");
  const [result, setResult] = useState<ReturnType<typeof staffFileTasks>>();
  const [status, setStatus] = useState("");
  const [state, setState] = useState<Record<string, string>>({});
  const resultRef = useRef<HTMLElement>(null);

  useEffect(() => { if (result) focusResult(resultRef.current); }, [result]);

  function selectRole(value: CareRole) { setRole(value); setResult(undefined); setStatus(""); }
  function selectSetting(value: CareSetting) { setSetting(value); setResult(undefined); setStatus(""); }

  function build(role: CareRole, setting: CareSetting, sample = false) {
    setRole(role);
    setSetting(setting);
    setResult(staffFileTasks(role, setting));
    setState(sample ? { application: "Reviewed", interview: "Reviewed", references: "Requested" } : {});
    setStatus("");
  }

  function download() {
    if (!result) return;
    downloadCsv("care-staff-file-checklist.csv", [
      ["Role", "Care setting", "Stage", "Item", "Suggested owner", "Status", "What to record"],
      ...result.map(({ id, stage, task, owner, detail }) => [
        role, setting, stage, task, owner, state[id] ?? "To check", detail,
      ]),
    ]);
    setStatus("Checklist download started.");
  }

  return <div className={styles.panel}>
    <h2 className="h3" id="run-tool">Build a care staff file checklist</h2>
    <form className="stack gap-16" onSubmit={(event) => { event.preventDefault(); build(role, setting); }}>
      <div className={styles.editorGrid}><CareFields role={role} setting={setting} onRole={selectRole} onSetting={selectSetting} /></div>
      <div className={styles.actions}>
        <button className="btn btn-primary" type="submit">Build checklist</button>
        <button className="btn btn-ghost" type="button" onClick={() => build("Adult support worker", "Home care", true)}>Load a sample checklist</button>
      </div>
    </form>

    {result && <section className={styles.result} tabIndex={-1} ref={resultRef} aria-labelledby="staff-result">
      <h2 className="h3" id="staff-result">{role} checklist</h2>
      <p>{result.filter(({ id }) => state[id] === "Reviewed").length} of {result.length} items marked reviewed.</p>
      <p className="small">Use the checklist with your recruitment policy. Record your evidence and review decisions in the staff file.</p>
      <div className={styles.checkList}>
        {result.map(({ id, stage, task, owner, detail }) => <div className={styles.row} key={id}>
          <p className="small">{stage} · {owner}</p>
          <h3 className="h4">{task}</h3>
          <p className="small">{detail}</p>
          <Field label="Status"><select aria-label={task + " status"} value={state[id] ?? "To check"} onChange={(event) => {
            setState((previous) => ({ ...previous, [id]: event.target.value }));
          }}>{statuses.map((option) => <option key={option}>{option}</option>)}</select></Field>
        </div>)}
      </div>
      <button className="btn btn-primary self-start" type="button" onClick={download}>Download checklist CSV</button>
      <Notice status={status} />
    </section>}
  </div>;
}

export function InductionTool() {
  const [role, setRole] = useState<CareRole>("Care assistant");
  const [setting, setSetting] = useState<CareSetting>("Care home");
  const [start, setStart] = useState("");
  const [plan, setPlan] = useState<PlanItem[]>();
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");
  const resultRef = useRef<HTMLElement>(null);
  const hasPlan = Boolean(plan);

  useEffect(() => { if (hasPlan) focusResult(resultRef.current); }, [hasPlan]);

  function edited() { setPlan(undefined); setStatus(""); setError(""); }

  function build(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const firstDay = dayIndex(start);
    if (firstDay === undefined) {
      setError("Choose a valid start date.");
      return;
    }
    setPlan(inductionTasks(role, setting, firstDay));
    setError("");
    setStatus("");
  }

  function change(id: string, patch: Partial<PlanItem>) {
    setPlan((current) => current?.map((item) => item.id === id ? { ...item, ...patch } : item));
    setStatus("");
  }

  function download() {
    if (!plan) return;
    if (plan.some(({ date, task, owner }) => dayIndex(date) === undefined || !task.trim() || !owner.trim())) {
      setStatus("Enter a valid date, activity and owner for every row before downloading.");
      return;
    }
    downloadCsv("care-worker-induction-plan.csv", [
      ["Role", "Care setting", "Stage", "Activity", "Owner", "Due date", "Completion or evidence"],
      ...plan.map(({ phase, task, owner, date }) => [role, setting, phase, task.trim(), owner.trim(), date, ""]),
    ]);
    setStatus("Induction plan download started.");
  }

  return <div className={styles.panel}>
    <h2 className="h3" id="run-tool">Plan the first week</h2>
    <form className="stack gap-16" onSubmit={build}>
      <div className={styles.editorGrid}>
        <CareFields role={role} setting={setting} onRole={(value) => { setRole(value); edited(); }} onSetting={(value) => { setSetting(value); edited(); }} />
        <Field label="First shift date"><input type="date" required value={start} onChange={(e) => { setStart(e.target.value); edited(); }} /></Field>
      </div>
      <div className={styles.actions}>
        <button className="btn btn-primary" type="submit">Create induction plan</button>
        <button className="btn btn-ghost" type="button" onClick={() => {
          setRole("Care assistant");
          setSetting("Care home");
          setStart("2027-01-11");
          setPlan(inductionTasks("Care assistant", "Care home", dayIndex("2027-01-11")!));
          setStatus("");
          setError("");
        }}>Load a sample plan</button>
      </div>
    </form>
    <Notice error={error} />
    {plan && <section className={styles.result} aria-labelledby="induction-result" tabIndex={-1} ref={resultRef}>
      <h2 className="h3" id="induction-result">{role} induction plan</h2>
      <p className="small">Adjust the suggested dates to match the rota. Assign each activity and agree who records it as completed.</p>
      <div className={styles.rows}>
        {plan.map(({ id, phase, task, owner, date }) => <div className={styles.row} key={id}>
          <h3 className="h4">{phase}</h3>
          <Field label="Activity"><input value={task} maxLength={240} onChange={(e) => change(id, { task: e.target.value })} /></Field>
          <div className={styles.editorGrid}>
            <Field label="Owner"><input value={owner} maxLength={100} onChange={(e) => change(id, { owner: e.target.value })} /></Field>
            <Field label="Due date"><input type="date" value={date} onChange={(e) => change(id, { date: e.target.value })} /></Field>
          </div>
        </div>)}
      </div>
      <button className="btn btn-primary self-start" type="button" onClick={download}>Download induction plan CSV</button>
      <Notice status={status} />
    </section>}
  </div>;
}
