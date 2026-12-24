// Every docs page in one file, for AI assistants.
import type { APIRoute } from "astro";
import { asMarkdown, docPages, INTRO, text } from "../../lib/developer-docs";

export const GET: APIRoute = async () =>
  text(`# AdFunnl API\n\n> ${INTRO}\n\n${(await docPages()).map(asMarkdown).join("\n---\n\n")}`);
