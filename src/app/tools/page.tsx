import { ReadingLinks, StoryCTA, StoryHero, StorySection, StoryShell } from "@/components/story/StoryParts";
import { toolOrder, toolPages, toolPaths } from "@/lib/recruitment-tools/pages";
import { pageMetadata } from "@/lib/story/metadata";

export const metadata = pageMetadata(
  "Free CV, Recruitment and Workforce Tools",
  "Format a CV, check employment gaps and reference coverage, generate reference requests or plan care worker onboarding.",
  "/tools/",
);

const recruitment = [
  { href: toolPaths.cv, title: "CV template formatter", copy: "Move your existing CV into an editable Word template." },
  ...toolOrder.map((key) => ({ href: toolPaths[key], title: toolPages[key].label, copy: toolPages[key].description })),
];

const workforce = [
  { href: "/tools/cost-calculator/", title: "Calculate your review workload", copy: "Estimate monthly staff time and cost from your own inputs." },
  { href: "/tools/roi-calculator/", title: "Compare two ways of doing the work", copy: "Compare current and proposed costs, including setup." },
  { href: "/tools/audit-readiness/", title: "Review your record-keeping process", copy: "Identify requirements, evidence and follow-up work." },
  { href: "/tools/penalty-calculator/", title: "Explore a right-to-work penalty scenario", copy: "Use a hypothetical count and published rates, with the official framework." },
  { href: "/tools/audit-probability/", title: "Understand enforcement figures", copy: "Read what published data can tell you before drawing conclusions." },
];

export default function Page() {
  return (
    <StoryShell>
      <StoryHero label="Certifyd tools" title="Free CV and recruitment tools" intro="Format a CV, check dates and references, or plan the work before a new starter’s first shift." action="Choose a tool" href="#tools" />
      <StorySection id="tools" title="CV and recruitment tools"><ReadingLinks items={recruitment} /></StorySection>
      <StorySection id="workforce-tools" title="Workforce planning and review"><ReadingLinks items={workforce} /></StorySection>
      <StoryCTA title="See how Certifyd can support your hiring workflow" />
    </StoryShell>
  );
}
