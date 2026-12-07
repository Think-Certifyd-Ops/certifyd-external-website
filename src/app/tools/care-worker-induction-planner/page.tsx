import { ToolLanding } from "@/components/recruitment-tools/ToolLanding";
import { InductionTool } from "@/components/recruitment-tools/CareTools";
import { toolPages, toolPaths } from "@/lib/recruitment-tools/pages";
import { pageMetadata } from "@/lib/story/metadata";

const page = toolPages.induction;
export const metadata = pageMetadata(page.title, page.description, toolPaths.induction);

export default function Page() {
  return <ToolLanding name="induction"><InductionTool /></ToolLanding>;
}
