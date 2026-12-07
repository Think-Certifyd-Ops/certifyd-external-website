import { ToolLanding } from "@/components/recruitment-tools/ToolLanding";
import { RangeTool } from "@/components/recruitment-tools/RangeTool";
import { toolPages, toolPaths } from "@/lib/recruitment-tools/pages";
import { pageMetadata } from "@/lib/story/metadata";

const page = toolPages.coverage;
export const metadata = pageMetadata(page.title, page.description, toolPaths.coverage);

export default function Page() {
  return <ToolLanding name="coverage"><RangeTool mode="reference" /></ToolLanding>;
}
