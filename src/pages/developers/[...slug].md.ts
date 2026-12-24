// Every docs page as plain Markdown, at its own address with .md added.
import type { APIRoute } from "astro";
import { asMarkdown, docPages, text, type DocPage } from "../../lib/developer-docs";

export const getStaticPaths = async () => (await docPages()).map((page) => ({ params: { slug: page.id }, props: { page } }));
export const GET: APIRoute = ({ props }) => text(asMarkdown(props.page as DocPage), "text/markdown");
