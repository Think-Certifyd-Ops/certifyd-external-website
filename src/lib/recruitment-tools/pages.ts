export const toolPaths = {
  employment: "/tools/employment-history-checker/",
  request: "/tools/reference-request-generator/",
  coverage: "/tools/reference-coverage-calculator/",
  staff: "/resources/care-worker-onboarding-checklist/",
  induction: "/tools/care-worker-induction-planner/",
  cv: "/tools/cv-formatter/",
} as const;

export type ToolKey = Exclude<keyof typeof toolPaths, "cv">;

export const official = {
  history: { label: "GOV.UK how to get proof of employment history", href: "https://www.gov.uk/get-proof-employment-history" },
  acas: { label: "Acas employment reference request letter", href: "https://www.acas.org.uk/reference-request-letter-template" },
  references: { label: "GOV.UK guidance on work references", href: "https://www.gov.uk/work-reference" },
  cqc: { label: "CQC Regulation 19 guidance", href: "https://www.cqc.org.uk/guidance-regulation/providers/regulations-service-providers-and-managers/health-social-care-act/regulation-19" },
  safer: { label: "Skills for Care pre-employment checks", href: "https://www.skillsforcare.org.uk/Recruitment-and-retention/Safer-recruitment/Pre-employment-checks.aspx" },
  nhs: { label: "NHS Employers employment history and reference checks standard", href: "https://www.nhsemployers.org/publications/employment-history-and-reference-checks-standard" },
  rightToWork: { label: "GOV.UK right to work checks", href: "https://www.gov.uk/check-job-applicant-right-to-work" },
  dbs: { label: "GOV.UK DBS eligibility tool", href: "https://www.gov.uk/find-out-dbs-check" },
  induction: { label: "Skills for Care induction toolkit", href: "https://www.skillsforcare.org.uk/Recruitment-and-retention/Induction-toolkit/Induction-toolkit.aspx" },
  firstWeek: { label: "Skills for Care week one checklist", href: "https://www.skillsforcare.org.uk/Recruitment-and-retention/Induction-toolkit/Week-one.aspx" },
  certificate: { label: "Skills for Care Care Certificate standards", href: "https://www.skillsforcare.org.uk/Developing-your-workforce/Care-Certificate/Care-Certificate-standards.aspx/" },
};

export type ToolPage = {
  label: string;
  title: string;
  headline: string;
  description: string;
  lead: string;
  action: string;
  exampleTitle: string;
  example: [string, string][];
  howTitle: string;
  how: [string, string][];
  faqTitle: string;
  faqs: { q: string; a: string }[];
  sources: { label: string; href: string }[];
  related: (keyof typeof toolPaths)[];
  close: { title: string; body: string; action: string; label: string; href: string };
};

export const toolPages: Record<ToolKey, ToolPage> = {
  employment: {
    label: "Employment history checker",
    title: "Free CV Employment History and Gap Checker",
    headline: "Find gaps in a CV’s employment history",
    description: "Turn a CV into an editable work history. Check for missing months and overlapping jobs, then download a timeline to review or share.",
    lead: "Read dates from a CV or enter them yourself. See which months are accounted for, which need a follow-up and where roles overlap.",
    action: "Check an employment history",
    exampleTitle: "Example employment timeline",
    example: [
      ["Stock assistant", "September 2022 to November 2023"],
      ["Dates to clarify", "December 2023 to February 2024"],
      ["Team leader", "March 2024 to October 2025"],
    ],
    howTitle: "How to check for gaps in a CV",
    how: [
      ["Start with the dates you have", "Add a Word, searchable PDF or text CV, or enter jobs by hand. Check the extracted dates against the original CV. Add any missing jobs or periods of self-employment."],
      ["Review missing months and overlaps", "The tool counts each month once. A part-time job may overlap another contract. A year without a month needs clarification before you treat the timeline as complete."],
      ["Record the next question", "Download the timeline and ask about the exact period. For example, “Can you confirm what you were doing between December 2023 and February 2024?”"],
    ],
    faqTitle: "Questions about employment history gaps",
    faqs: [
      { q: "What counts as a gap in employment history?", a: "In this tool, a gap is a calendar month between the first and last completed entries that no entered date range covers. The CV may omit a role or use approximate dates, so confirm the dates before drawing a conclusion." },
      { q: "How do I explain an employment gap on my CV?", a: "Give the period and a brief factual explanation, such as studying, caring, looking for work or taking a career break. Use details you are comfortable sharing. Add any relevant work or training from the period if it helps explain your experience." },
      { q: "What if the CV gives years only or says present?", a: "Year-only dates stay open for review. Enter a month when you can confirm it. Select Ongoing for a current role and the tool will count through the current month." },
      { q: "How can I find my UK employment history?", a: "Check your payslips, contracts and records from previous employers. HMRC can also provide employment records through your personal tax account or the HMRC app. Use the guidance below to check which years and records are available." },
      { q: "Can I use this for my own CV?", a: "Yes. Check your dates before submitting an application. You can download a CSV and fill in missing months, then put the corrected details in the employer’s application or CV template." },
      { q: "How far back should a care employer check?", a: "Where Schedule 3 applies in England, the CQC guidance calls for a full employment history and a satisfactory written explanation of gaps. Check the requirements that apply to the role and service. The date calculation covers the period you provide." },
      { q: "Does the checker verify someone’s previous employment?", a: "It calculates coverage from the dates you enter. Follow up with the applicant or use your reference process to confirm their actual employment history." },
      { q: "Do I need to upload a CV or create an account?", a: "You can enter dates by hand, use the sample or open a file in your browser. The tool runs on your device and supports up to 40 entries. The CSV download is free." },
    ],
    sources: [official.history, official.cqc, official.safer],
    related: ["cv", "coverage", "request"],
    close: { title: "Review work history as applications arrive", body: "Bring emailed CVs into one recruitment queue, check the source and ask for missing information from the same case.", action: "Message Certifyd about CV intake", label: "See CV intake for teams", href: "/solutions/email-cv-intake/" },
  },
  request: {
    label: "Reference request generator",
    title: "Free Employment Reference Request Generator",
    headline: "Write an employment reference request",
    description: "Create a tailored employment reference request email, questions for the referee and a follow-up email. Copy your drafts or download them for free.",
    lead: "Add the role, employer and dates you want to confirm. Get a request email, questions for the referee and a follow-up you can send from your own inbox.",
    action: "Create a reference request",
    exampleTitle: "What the referee receives",
    example: [
      ["The request", "Confirm a past role and dates given by the applicant."],
      ["The questions", "Ask who is replying and what they can confirm."],
      ["The reminder", "Follow up once and ask who owns the request if it moved."],
    ],
    howTitle: "How to ask a previous employer for a reference",
    how: [
      ["Agree what you need to confirm", "Use your recruitment policy and explain the kind of reference you need. Confirm that the applicant knows who you intend to contact."],
      ["Give the referee enough context", "State the role the person applied for and dates they gave you. Ask the referee to confirm or correct those dates. Use the care set when you need questions about relevant conduct and reasons for leaving."],
      ["Review the reply and track the follow-up", "If the reply is late, confirm who owns the request. Compare dates and job details with the application and send any discrepancy to your reviewer."],
    ],
    faqTitle: "Questions about requesting a work reference",
    faqs: [
      { q: "What should a reference request email include?", a: "Include who you are, the applicant’s name, relevant role and employment dates, what you want the referee to confirm and how they should reply. A reply date helps them plan when the request is time-sensitive." },
      { q: "When can I ask an applicant’s current employer for a reference?", a: "Acas recommends asking at the final stage, after a conditional offer. Get the applicant’s permission before approaching their current employer. Apply your recruitment policy and consider sector-specific duties." },
      { q: "What if the previous employer won’t provide a reference?", a: "Ask whether they can give a basic factual reference or identify a person authorised to respond. If that is unavailable, check what alternative evidence your policy and role requirements allow." },
      { q: "How long should I wait before following up?", a: "Use the reply date you gave. If you gave no date, agree a reasonable one based on the hire timeline, then send a short reminder that makes it easy to reply or redirect the request." },
      { q: "What should I ask in a care worker reference?", a: "Ask for employment dates and duties. Where the role and regulations require them, seek relevant conduct evidence and confirmation of the reason for leaving previous work with children or vulnerable adults. Use your safer recruitment policy to decide the exact questions." },
      { q: "Can I use the drafts in Outlook or Gmail?", a: "Yes. Copy each draft into your email, or download a plain-text file containing the request, questionnaire and reminder. Review the wording and recipient before sending." },
    ],
    sources: [official.acas, official.references, official.safer, official.cqc],
    related: ["coverage", "employment", "staff"],
    close: { title: "Send and chase references from the applicant’s case", body: "Set when requests go out, follow up on unanswered requests and review replies alongside the work history.", action: "Message Certifyd about references", label: "See automated reference chasing", href: "/solutions/reference-chasing/" },
  },
  coverage: {
    label: "Reference coverage calculator",
    title: "Free Employment Reference Coverage Calculator",
    headline: "See which dates your references cover",
    description: "Enter a review period and the dates covered by returned employment references. Find missing days and download a report to follow up.",
    lead: "Enter the period you need to review and the dates confirmed in each returned reference. See where replies leave a gap and which periods still need attention.",
    action: "Calculate reference coverage",
    exampleTitle: "Example reference date review",
    example: [
      ["Review period", "1 January 2023 to 31 December 2025"],
      ["First reply covers", "1 January 2023 to 30 June 2024"],
      ["Second reply starts", "1 September 2024 · Follow up on July and August"],
    ],
    howTitle: "How to calculate reference coverage",
    how: [
      ["Choose the review period", "Enter the start and end dates your policy requires. Where the policy uses a rolling period, confirm the date you’re counting back from."],
      ["Use the dates in each returned reference", "Enter what the referee confirms. Mark unanswered requests as awaiting reply. Different periods from the same employer can be entered separately."],
      ["Follow up on uncovered dates", "Download the report and follow up on the dates shown. If a referee supplied dates outside the review window, the calculator counts the part inside it."],
    ],
    faqTitle: "Questions about checking reference coverage",
    faqs: [
      { q: "How many years of references do I need?", a: "Use the requirements for the role, service and your organisation. The NHS Employment Check Standards give examples of a three-year period. Choose the applicable window for your review." },
      { q: "How do I calculate three years of reference coverage?", a: "Set the required end date and the beginning of the lookback period under your policy. Add the exact dates confirmed by each referee. The result shows the covered and uncovered days in that window." },
      { q: "Do overlapping employment references double-count?", a: "Each day counts once, even when more than one referee confirms it. If a reference extends beyond your review period, only the overlapping portion counts." },
      { q: "Do pending references count toward the total?", a: "Coverage uses dates on rows marked Reference received. Clear that box for requests awaiting a response. You can update the calculation once the reply comes back." },
      { q: "What if a reference only provides a month or year?", a: "Ask for the precise dates or document the level of certainty under your policy. Leave those dates open in the tool until they can be entered accurately." },
      { q: "Can a personal reference cover an employment gap?", a: "The evidence your organisation can use depends on the role and applicable guidance. Review its content and provenance before adding a period as covered." },
      { q: "Does covering every day complete the reference check?", a: "The calculation shows date coverage. Review the source, content and suitability of the references under your policy before recording a decision." },
    ],
    sources: [official.nhs, official.cqc],
    related: ["request", "employment", "staff"],
    close: { title: "Keep your reference dates and replies together", body: "Send requests from a worker’s case, track replies and give the review team the history and supporting evidence in one place.", action: "Talk to Certifyd about reference workflows", label: "See reference chasing", href: "/solutions/reference-chasing/" },
  },
  staff: {
    label: "Care staff file checklist",
    title: "Care Worker Onboarding and Staff File Checklist",
    headline: "Build a care staff file checklist",
    description: "Build an editable care worker onboarding and staff file checklist for your role and care setting. Track evidence and download a free CSV.",
    lead: "Choose a role and care setting in England. Track what your team has requested, received and reviewed from application to first shift.",
    action: "Build a staff-file checklist",
    exampleTitle: "What a manager can review",
    example: [
      ["Employment history", "Reviewed · Gap explanation recorded"],
      ["Employment references", "Requested · Awaiting replies"],
      ["Start decision", "To check · Assigned to the manager"],
    ],
    howTitle: "How to build a staff file for a care worker",
    how: [
      ["Start with the job and care setting", "Choose the closest role and setting, then use your policy to add or adapt requirements relevant to the duties and service."],
      ["Track evidence and review separately", "Mark an item requested, received or reviewed. Keep underlying documents and named decisions in your secure staff file."],
      ["Handover the outstanding work", "Download the checklist for the recruiter, compliance lead or registered manager. Agree who handles any follow-up before the worker starts."],
    ],
    faqTitle: "Questions about safer recruitment and care staff files",
    faqs: [
      { q: "What should be in a care worker’s staff file?", a: "Common records include application and employment history, interview records, identity and right to work evidence, applicable DBS outcomes, reference review, and qualifications or registration for the role. Induction and supervision records are also useful for the handover. Check your duties and service requirements." },
      { q: "What does CQC Regulation 19 cover?", a: "It addresses fit and proper persons employed by regulated providers in England. CQC guidance explains the recruitment checks and availability of the information in Schedule 3, with differences for some roles and volunteers." },
      { q: "Do all care workers need the same DBS check?", a: "DBS eligibility depends on the duties and whether the work is regulated activity. Use the official eligibility guidance and follow the process for your nation." },
      { q: "How do I record the right to work check?", a: "Follow the applicable GOV.UK route. Record when and how you completed the check and retain the evidence required by that route. Keep track of follow-up checks where they apply." },
      { q: "What is the difference between received and reviewed?", a: "Received means the file or reply arrived. Reviewed means a designated person checked it, recorded their decision and noted any follow-up. The checklist keeps those states visible." },
      { q: "How should I use this checklist for an agency worker?", a: "Confirm which checks the agency handles, what evidence your service needs and who reviews it for the assignment. Record named responsibilities and use the applicable provider and service requirements." },
      { q: "Can I download the checklist for Excel?", a: "Yes. Download the CSV and open it in Excel, Google Sheets or another spreadsheet editor. It includes the selected role and setting, each item, its suggested owner and your status." },
    ],
    sources: [official.cqc, official.safer, official.rightToWork, official.dbs],
    related: ["employment", "request", "induction"],
    close: { title: "Manage staff files and the work behind them", body: "Bring the checks you already use. Certifyd can request documents, follow up and surface the items that still need a manager’s review.", action: "Message Certifyd about onboarding", label: "See Certifyd for care providers", href: "/solutions/care-providers/" },
  },
  induction: {
    label: "Care worker induction planner",
    title: "Free Care Worker Induction Plan and Checklist",
    headline: "Plan a care worker’s first week",
    description: "Create an editable care worker induction plan by role, care setting and start date. Assign activities, set due dates and download a free CSV.",
    lead: "Choose a role, setting and first shift date. Get a plan you can edit and hand over, with first-day activities, training, shadowing and a named owner for each step.",
    action: "Create an induction plan",
    exampleTitle: "Example new starter handover",
    example: [
      ["Before the first shift", "Line manager sends start details and schedules shadowing."],
      ["First shift", "Supervisor shows the worker how to raise concerns and get help."],
      ["First week", "Training lead checks progress and agrees the next review."],
    ],
    howTitle: "What to include in a care worker induction plan",
    how: [
      ["Prepare the first shift", "Share when and where the person is starting, who will meet them and what to bring. Agree any support they’ll need to take part in induction."],
      ["Arrange the learning and supervision", "Cover local safety procedures, safeguarding, handovers and the care setting. Book supervised practice and agree who will assess role-specific competence."],
      ["Record progress and agree the next review", "Name the person who records each activity. Review what is complete, record outstanding evidence, and agree when to check progress again."],
    ],
    faqTitle: "Questions about care worker induction",
    faqs: [
      { q: "What should a care worker cover on their first day?", a: "Introduce the worker to their supervisor, team and work setting. Cover how to raise concerns, local emergency procedures, and who can help during the shift. Check they understand the tasks they’re expected to do and what supervision is in place." },
      { q: "How long should induction take?", a: "Use a schedule that fits the person, their experience, working pattern and role. This planner covers the first week and a follow-up. Continue training, supervision and assessment as required." },
      { q: "Does induction complete the Care Certificate?", a: "The Care Certificate has its own standards and assessment requirements. Use induction to plan and evidence learning, then follow your assessment process and the official standards." },
      { q: "What should be different for home care?", a: "Plan how the worker gets help away from a site, cover lone-working and escalation arrangements, and organise supervised visits with a named person. Check the specific service requirements and the support the worker needs." },
      { q: "Who signs off an induction activity?", a: "Assign an owner for each activity and agree who is authorised to record completion or assess competence. Record the date and supporting evidence under your induction policy." },
      { q: "Can I change the dates and download it into Excel?", a: "Yes. The dates are suggested calendar days around the first shift. Edit the date, person responsible and activity before downloading a CSV you can open in Excel or another spreadsheet editor." },
    ],
    sources: [official.induction, official.firstWeek, official.certificate],
    related: ["staff", "request", "employment"],
    close: { title: "Make induction part of the same hiring workflow", body: "Send the right starter instructions and follow up on missing acknowledgements and evidence from the worker’s record.", action: "Talk to Certifyd about onboarding", label: "See care worker onboarding", href: "/solutions/care-providers/" },
  },
};

export const toolOrder: ToolKey[] = ["employment", "request", "coverage", "staff", "induction"];
