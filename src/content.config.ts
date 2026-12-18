import { defineCollection, z } from "astro:content";
import { glob } from "astro/loaders";

const entry = {
  schema: z.object({
    title: z.string(),
    date: z.coerce.date(),
    summary: z.string().optional(),
  }),
};

const records = defineCollection({
  loader: glob({ pattern: "**/*.md", base: "./src/content/records" }),
  ...entry,
});

const notes = defineCollection({
  loader: glob({ pattern: "**/*.md", base: "./src/content/notes" }),
  ...entry,
});

const pits = defineCollection({
  loader: glob({ pattern: "**/*.md", base: "./src/content/pits" }),
  ...entry,
});

export const collections = { records, notes, pits };
