// The list of docs pages, for AI assistants.
import type { APIRoute } from "astro";
import { docPages, INTRO, SITE, text } from "../../lib/developer-docs";

export const GET: APIRoute = async () => {
  const pages = await docPages();
  const list = (group: string) =>
    pages.filter((p) => p.data.group === group)
      .map((p) => `- [${p.data.title}](${SITE}/developers/${p.id}.md): ${p.data.summary}`).join("\n");
  return text(`# AdFunnl API

> ${INTRO} Read only, REST and JSON, OAuth 2.0 with PKCE.

Every page in one file: ${SITE}/developers/llms-full.txt
OpenAPI definition: ${SITE}/developers/openapi.yaml

## Guides

${list("Guides")}

## Reference

${list("Reference")}
`);
};
