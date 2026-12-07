import { ToolLanding } from "@/components/recruitment-tools/ToolLanding";
import { RangeTool } from "@/components/recruitment-tools/RangeTool";
import { toolPages, toolPaths } from "@/lib/recruitment-tools/pages";
import { pageMetadata } from "@/lib/story/metadata";

const page = toolPages.employment;
export const metadata = pageMetadata(page.title, page.description, toolPaths.employment);

export default function Page() {
  return <ToolLanding name="employment"><RangeTool mode="employment" /></ToolLanding>;
}
