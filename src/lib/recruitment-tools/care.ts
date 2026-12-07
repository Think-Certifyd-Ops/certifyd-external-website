import { isoDay } from "./dates";

export const roles = ["Care assistant", "Adult support worker", "Registered nurse"] as const;
export type CareRole = (typeof roles)[number];
export const settings = ["Care home", "Home care", "Supported living"] as const;
export type CareSetting = (typeof settings)[number];

export type ReviewTask = { id: string; task: string; owner: string; stage: string; detail: string };

const universalTasks: ReviewTask[] = [
  { id: "application", task: "Application and employment history", owner: "Recruiter", stage: "Application", detail: "Keep the application and CV. Record explanations for any gaps or dates that needed checking." },
  { id: "interview", task: "Interview record", owner: "Hiring manager", stage: "Application", detail: "Record who interviewed the applicant and the outcome." },
  { id: "identity", task: "Identity evidence", owner: "Recruiter", stage: "Pre-employment checks", detail: "Record how the applicant’s identity was checked under your recruitment policy." },
  { id: "rtw", task: "Right to work check", owner: "Compliance lead", stage: "Pre-employment checks", detail: "Use the applicable GOV.UK route and record the check and any follow-up date." },
  { id: "dbs", task: "DBS eligibility and check outcome", owner: "Compliance lead", stage: "Pre-employment checks", detail: "Check eligibility against the duties and retain the outcome your policy requires." },
  { id: "references", task: "Employment references", owner: "Recruiter", stage: "Pre-employment checks", detail: "Record replies and review decisions. Follow up on conflicting dates, missing information and unclear evidence." },
  { id: "qualifications", task: "Role-specific qualifications and training", owner: "Hiring manager", stage: "Pre-employment checks", detail: "Record the course or qualification and where its review is evidenced." },
  { id: "induction", task: "Induction and supervision plan", owner: "Line manager", stage: "Before the first shift", detail: "Agree the first shift, induction activities and any supervision needed." },
  { id: "signoff", task: "Start decision and follow-up dates", owner: "Registered manager or delegated reviewer", stage: "Before the first shift", detail: "Record the named decision maker, date, conditions and any follow-up work." },
];

export function staffFileTasks(role: CareRole, setting: CareSetting) {
  const registration: ReviewTask[] = role === "Registered nurse" ? [{
    id: "registration", task: "Professional registration", owner: "Compliance lead", stage: "Pre-employment checks",
    detail: "Check current registration for the role and record the result and the date reviewed.",
  }] : [];
  const home: ReviewTask[] = setting === "Home care" ? [{
    id: "home", task: "Lone working and first visit arrangements", owner: "Line manager", stage: "Before the first shift",
    detail: "Confirm the contact and escalation arrangements for supervised visits and lone working.",
  }] : [];
  return [...universalTasks.slice(0, 7), ...registration, ...home, ...universalTasks.slice(7)];
}

export type PlanItem = { id: string; phase: string; task: string; owner: string; date: string };

export function inductionTasks(role: CareRole, setting: CareSetting, start: number): PlanItem[] {
  const locationTask = {
    "Care home": "Tour the home, meet the shift team and practise handover",
    "Home care": "Review lone-working procedures and arrange a supervised visit",
    "Supported living": "Review the individual support arrangements and escalation contacts",
  }[setting];
  const roleTask = {
    "Care assistant": "Discuss the Care Certificate and agree which learning needs assessment",
    "Adult support worker": "Review person-centred support plans and agree role-specific learning",
    "Registered nurse": "Agree clinical supervision and role-specific competency checks",
  }[role];
  return [
    { id: "welcome", phase: "Before the start", task: "Send first-shift details, named contact and what to bring", owner: "Line manager", date: isoDay(start - 2) },
    { id: "supervision", phase: "Before the start", task: "Plan shadowing and agree supervision for the first week", owner: "Line manager", date: isoDay(start - 1) },
    { id: "workplace", phase: "First shift", task: locationTask, owner: "Named supervisor", date: isoDay(start) },
    { id: "safety", phase: "First shift", task: "Cover safeguarding, emergency procedures and how to raise concerns", owner: "Named supervisor", date: isoDay(start) },
    { id: "learning", phase: "First week", task: roleTask, owner: "Training lead", date: isoDay(start + 2) },
    { id: "evidence", phase: "First week", task: "Record completed activities and agree any outstanding training", owner: "Training lead", date: isoDay(start + 4) },
    { id: "review", phase: "Review", task: "Check in and confirm support, supervision and next review date", owner: "Line manager", date: isoDay(start + 7) },
  ];
}
