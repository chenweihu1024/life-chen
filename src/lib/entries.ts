import { getCollection, type CollectionEntry } from "astro:content";
import { withBase } from "./paths";

type Kind = "records" | "notes";

export function formatDate(date: Date) {
  return new Intl.DateTimeFormat("zh-CN", {
    year: "numeric",
    month: "long",
    day: "numeric",
  }).format(date);
}

export async function listEntries(kind: Kind) {
  const entries = await getCollection(kind);
  return entries.sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf());
}

export function entryPath(kind: Kind, entry: CollectionEntry<Kind>) {
  const folder = kind === "records" ? "records" : "notes";
  return withBase(`/${folder}/${entry.id}/`);
}
