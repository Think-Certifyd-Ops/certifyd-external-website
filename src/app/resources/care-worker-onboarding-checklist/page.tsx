import { StaffFileTool } from "@/components/recruitment-tools/CareTools";
import { ToolLanding } from "@/components/recruitment-tools/ToolLanding";
import { toolPages, toolPaths } from "@/lib/recruitment-tools/pages";
import { pageMetadata } from "@/lib/story/metadata";
import styles from "./checklist.module.css";

const sections = [
  {
    id: "application",
    title: "Review the application",
    owner: "Recruiter or hiring manager",
    items: [
      ["Gather the application and CV", "Record the role, site and applicant’s contact details. Put the form and CV next to the application record so the next reviewer can find both."],
      ["Review the employment history", "Ask the applicant about gaps or unclear dates and record their explanation. Identify which previous employers you need to contact under your policy."],
      ["Assign someone to review the file", "Agree who will request the evidence, who will review it and who will decide whether the worker can start."],
    ],
  },
  {
    id: "checks",
    title: "Collect and review pre-employment evidence",
    owner: "Recruitment or compliance lead",
    items: [
      ["Complete the right to work check", "Follow the applicable GOV.UK checking route before employment and record who completed the check and when."],
      ["Confirm the appropriate DBS route", "Check eligibility for the role and follow your approved process. Record the outcome your policy requires and restrict access to sensitive records."],
      ["Request and review references", "Separate requests sent, replies received and references accepted. Follow up on missing or conflicting information before closing the task."],
      ["Review role-specific evidence", "Check qualifications, professional registration and training where the role requires them. Log any outstanding evidence and its owner."],
    ],
  },
  {
    id: "first-shift",
    title: "Plan induction and sign off the first shift",
    owner: "Registered manager or delegated reviewer",
    items: [
      ["Give the worker a start plan", "Confirm the site, shift, supervisor and induction activities. Schedule shadowing or supervised work where required."],
      ["Record the start decision", "Have the designated reviewer document the decision, supporting evidence and any conditions on the start. Make outstanding tasks visible to the person arranging the shift."],
      ["Set follow-up dates", "Record when you’ll review supervision, training and any time-limited checks. Give each task an owner before handing the file over."],
    ],
  },
] as const;

const page = toolPages.staff;
export const metadata = pageMetadata(page.title, page.description, toolPaths.staff);

function ChecklistGuide() {
  return (
    <div className={styles.guide}>
      <div className="wrap stack gap-24">
        <h2 className="h2">From application to first shift</h2>
        <nav aria-label="Checklist stages" className="btn-row">
          {sections.map((section) => <a key={section.id} href={"#" + section.id} className="btn btn-secondary">{section.title}</a>)}
        </nav>
        <div className="grid-3">
          {sections.map((section) => (
            <section className={styles.stage} id={section.id} key={section.id}>
              <h3 className="h3">{section.title}</h3>
              <p className="small">Suggested owner · {section.owner}</p>
              <ul className={styles.items}>
                {section.items.map(([task, detail]) => (
                  <li key={task} className="stack gap-6">
                    <strong>{task}</strong><p className="small">{detail}</p>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function ChecklistPage() {
  return <ToolLanding name="staff" guide={<ChecklistGuide />}><StaffFileTool /></ToolLanding>;
}
