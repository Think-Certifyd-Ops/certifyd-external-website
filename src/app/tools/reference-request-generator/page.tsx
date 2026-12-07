import { ToolLanding } from "@/components/recruitment-tools/ToolLanding";
import { ReferenceRequestTool } from "@/components/recruitment-tools/ReferenceRequestTool";
import { toolPages, toolPaths } from "@/lib/recruitment-tools/pages";
import { pageMetadata } from "@/lib/story/metadata";

const page = toolPages.request;
export const metadata = pageMetadata(page.title, page.description, toolPaths.request);

export default function Page() {
  return <ToolLanding name="request"><ReferenceRequestTool /></ToolLanding>;
}
