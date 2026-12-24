import { getCollection } from "astro:content";
import { readFileSync } from "node:fs";
import { join } from "node:path";

export const SITE = "https://www.adfunnl.com";
export const INTRO =
  "Build an app that reads a brand's advertising figures and store sales from AdFunnl, for the people who connect it.";

/** Every page, in reading order. */
export async function docPages() {
  const pages = (await getCollection("developers")).sort((a, b) => a.data.order - b.data.order);
  if (!pages.some((p) => p.data.group === "Reference")) throw new Error("The developer docs have no reference pages.");
  // The definition offered for download has to be the one the pages came from.
  const definition = readFileSync(join(process.cwd(), "public/developers/openapi.yaml"), "utf8");
  for (const page of pages) {
    const path = page.data.summary.match(/^`[A-Z]+ (\/\S+)`$/)?.[1];
    if (path && !definition.includes(`\n  ${path}:\n`)) throw new Error(`${path} has a page but isn't in openapi.yaml.`);
  }
  return pages;
}

export type DocPage = Awaited<ReturnType<typeof docPages>>[number];

/** A page as plain Markdown, with whole addresses, for an assistant. */
export const asMarkdown = (page: DocPage) =>
  `# ${page.data.title}\n\n${page.data.summary}\n\n${page.body ?? ""}\n`.replaceAll(
    /\]\((\/developers\/[^)#]+)(#[^)]+)?\)/g,
    (_, path, anchor = "") => `](${SITE}${path}.md${anchor})`,
  );

export const text = (body: string, type = "text/plain") =>
  new Response(body, { headers: { "Content-Type": `${type}; charset=utf-8` } });
