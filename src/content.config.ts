// The developer docs. Every file in src/content/developers, and
// public/developers/openapi.yaml, is written by the app repository
// (`bin/rails "public_api:docs[<this folder>]"` in api/). Edit them there.
// A page that lacks a field stops the build.
import { defineCollection, z } from "astro:content";
import { glob } from "astro/loaders";

export const collections = {
  developers: defineCollection({
    loader: glob({ pattern: "**/*.md", base: "./src/content/developers" }),
    schema: z.object({
      title: z.string().min(1),
      summary: z.string().min(1),
      group: z.enum(["Guides", "Reference"]),
      order: z.number(),
    }),
  }),
};
