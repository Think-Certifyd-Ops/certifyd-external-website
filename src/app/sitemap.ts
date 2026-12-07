import { toolOrder, toolPaths } from "@/lib/recruitment-tools/pages";
import { careChecklist, workflowTopics } from "@/lib/onboarding-pages";
import type { MetadataRoute } from "next";
import { getAllPosts } from "@/lib/blog";
import { getAllEpisodes } from "@/lib/podcast";
import { getAllForPages } from "@/lib/for-pages";
import { SEGMENTS } from "@/data/site/segments";
import { PUBLISHED_ROLES, guideIndexed, isIndexed } from "@/lib/regulations";
import { GUIDES } from "@/data/regulations/guides";

export const dynamic = "force-static";

const BASE_URL = "https://certifyd.io";

export default function sitemap(): MetadataRoute.Sitemap {
  // November 2026 rebuild. Regulations pages are listed when indexed: reviewed, or while the library is live.
  const indexedRoles = PUBLISHED_ROLES.filter(isIndexed);
  const rebuild: MetadataRoute.Sitemap = [
    ...["how-it-works", "solutions", "workers", "pricing"].map((p) => ({ url: `${BASE_URL}/${p}/`, changeFrequency: "monthly" as const, priority: 0.9 })),
    ...SEGMENTS.map((s) => ({ url: `${BASE_URL}/solutions/${s.slug}/`, changeFrequency: "monthly" as const, priority: 0.8 })),
    ...(indexedRoles.length ? [{ url: `${BASE_URL}/regulations/`, changeFrequency: "weekly" as const, priority: 0.8 }] : []),
    ...indexedRoles.map((r) => ({ url: `${BASE_URL}/regulations/${r.slug}/`, changeFrequency: "monthly" as const, priority: 0.7 })),
    ...GUIDES.filter(guideIndexed).map((g) => ({ url: `${BASE_URL}/regulations/${g.kind === "check" ? "checks" : "changes"}/${g.slug}/`, changeFrequency: "monthly" as const, priority: 0.7 })),
  ];
  const staticPages: MetadataRoute.Sitemap = [
    {
      url: BASE_URL + toolPaths.cv,
      lastModified: new Date("2026-12-07"),
      changeFrequency: "monthly",
      priority: 0.8,
    },
    ...toolOrder.filter((key) => key !== "staff").map((key) => ({
      url: BASE_URL + toolPaths[key],
      lastModified: new Date("2026-12-07"),
      changeFrequency: "monthly" as const,
      priority: 0.8,
    })),
    ...[...workflowTopics, careChecklist].map(({ path }) => ({
      url: `${BASE_URL}${path}`,
      lastModified: new Date(path === toolPaths.staff ? "2026-12-07" : "2026-11-26"),
      changeFrequency: "monthly" as const,
      priority: 0.8,
    })),
    {
      url: BASE_URL,
      changeFrequency: "weekly",
      priority: 1.0,
    },
    {
      url: `${BASE_URL}/about`,
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${BASE_URL}/contact`,
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: `${BASE_URL}/security`,
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${BASE_URL}/security/codewords`,
      changeFrequency: "monthly",
      priority: 0.9,
    },
    {
      url: `${BASE_URL}/support/codewords`,
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: `${BASE_URL}/account-deletion`,
      changeFrequency: "yearly",
      priority: 0.5,
    },
    {
      url: `${BASE_URL}/privacy`,
      changeFrequency: "yearly",
      priority: 0.5,
    },
    {
      url: `${BASE_URL}/terms`,
      changeFrequency: "yearly",
      priority: 0.5,
    },
    {
      url: `${BASE_URL}/cookies`,
      changeFrequency: "yearly",
      priority: 0.3,
    },
    {
      url: `${BASE_URL}/contract-activation`,
      changeFrequency: "monthly",
      priority: 0.9,
    },
    {
      url: `${BASE_URL}/careers`,
      changeFrequency: "monthly",
      priority: 0.6,
    },
    // Products
    {
      url: `${BASE_URL}/products`,
      changeFrequency: "monthly",
      priority: 0.9,
    },
    {
      url: `${BASE_URL}/products/portal`,
      changeFrequency: "monthly",
      priority: 0.9,
    },
    {
      url: `${BASE_URL}/products/verify`,
      changeFrequency: "monthly",
      priority: 0.9,
    },
    {
      url: `${BASE_URL}/products/sentinel`,
      changeFrequency: "monthly",
      priority: 0.9,
    },
    {
      url: `${BASE_URL}/products/codewords`,
      changeFrequency: "monthly",
      priority: 0.9,
    },
    {
      url: `${BASE_URL}/products/codewords/family`,
      changeFrequency: "monthly",
      priority: 0.9,
    },
    {
      url: `${BASE_URL}/products/codewords/business`,
      changeFrequency: "monthly",
      priority: 0.9,
    },
    {
      url: `${BASE_URL}/products/id`,
      changeFrequency: "monthly",
      priority: 0.9,
    },
    {
      url: `${BASE_URL}/products/shiftcheck`,
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${BASE_URL}/products/agent-watch`,
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${BASE_URL}/products/callcheck`,
      changeFrequency: "monthly",
      priority: 0.8,
    },
    // Industries
    {
      url: `${BASE_URL}/industries/recruitment`,
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${BASE_URL}/industries/trades`,
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${BASE_URL}/industries/care`,
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${BASE_URL}/industries/nhs`,
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${BASE_URL}/industries/workforce`,
      changeFrequency: "monthly",
      priority: 0.8,
    },
    // Partners
    {
      url: `${BASE_URL}/partners`,
      changeFrequency: "monthly",
      priority: 0.6,
    },
    // Resources (lead magnets)
    {
      url: `${BASE_URL}/resources/right-to-work-guide`,
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: `${BASE_URL}/resources/fair-work-agency-checklist`,
      changeFrequency: "monthly",
      priority: 0.7,
    },
    // Blog index
    {
      url: `${BASE_URL}/blog`,
      changeFrequency: "weekly",
      priority: 0.7,
    },
    // Tools hub
    {
      url: `${BASE_URL}/tools`,
      changeFrequency: "monthly",
      priority: 0.8,
    },
    // Individual tools
    {
      url: `${BASE_URL}/tools/penalty-calculator`,
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${BASE_URL}/tools/audit-probability`,
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${BASE_URL}/tools/audit-readiness`,
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${BASE_URL}/tools/cost-calculator`,
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${BASE_URL}/tools/deepfake-assessment`,
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${BASE_URL}/tools/roi-calculator`,
      changeFrequency: "monthly",
      priority: 0.8,
    },
  ];

  const blogPosts: MetadataRoute.Sitemap = getAllPosts().map((post) => ({
    url: `${BASE_URL}/blog/${post.slug}`,
    lastModified: new Date(post.updated || post.date),
    changeFrequency: "yearly",
    priority: 0.6,
  }));

  const forPages: MetadataRoute.Sitemap = getAllForPages().map((page) => ({
    url: `${BASE_URL}/for/${page.slug}`,
    lastModified: new Date("2026-10-13"),
    changeFrequency: "monthly",
    priority: 0.7,
  }));

  const podcastIndex: MetadataRoute.Sitemap = [
    {
      url: `${BASE_URL}/podcast`,
      changeFrequency: "weekly",
      priority: 0.7,
    },
  ];

  const podcastEpisodes: MetadataRoute.Sitemap = getAllEpisodes().map((ep) => ({
    url: `${BASE_URL}/podcast/${ep.slug}`,
    lastModified: new Date(ep.updated || ep.date),
    changeFrequency: "yearly",
    priority: 0.6,
  }));

  const entries = [...rebuild, ...staticPages, ...forPages, ...blogPosts, ...podcastIndex, ...podcastEpisodes];
  const retired = new Set(["/platform/","/tools/deepfake-assessment/","/products/verify/","/products/sentinel/","/products/agent-watch/","/products/callcheck/","/products/codewords/","/products/codewords/family/","/products/codewords/business/","/products/codewords/demo/","/security/codewords/","/support/codewords/","/products/", "/products/portal/", "/products/shiftcheck/", "/for/care-homes/", "/for/domiciliary-care/", "/for/recruitment-agencies/", "/for/staffing-agencies/"]);
  const added = ["/resources/worker-record-review-checklist/", "/resources/recruitment-placement-evidence-checklist/", "/platform/records/", "/outcomes/reduce-compliance-risk/", "/outcomes/import-compliance-records/", "/outcomes/reduce-compliance-admin/", "/outcomes/verified-worker-check-in/", "/outcomes/portable-worker-credentials/"];
  const all = [...entries, ...added.map(path => ({url: BASE_URL + path, changeFrequency: "monthly" as const, priority: 0.8}))];
  const changedOutcomePaths = new Set(["/outcomes/import-compliance-records/", "/outcomes/verified-worker-check-in/", "/outcomes/portable-worker-credentials/"]);
  return all.map(entry => {
    const url = entry.url.replace(/\/?$/, "/");
    return {...entry, url, ...(changedOutcomePaths.has(new URL(url).pathname) ? {lastModified: new Date("2026-10-15")} : {})};
  }).filter(entry => !retired.has(new URL(entry.url).pathname));
}
