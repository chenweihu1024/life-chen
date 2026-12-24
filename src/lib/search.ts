import { getCollection } from "astro:content";
import { alongLanes } from "../data/along";
import { sedimentSkills } from "../data/skills";
import { thoughtSparks } from "../data/thought-sparks";
import { withBase } from "./paths";

export type SearchSection = "notes" | "thoughts" | "sediment" | "pits" | "toys";

export type SearchItem = {
  id: string;
  section: SearchSection;
  sectionLabel: string;
  title: string;
  description: string;
  body: string;
  href: string;
};

export const searchSections: { id: "all" | SearchSection; label: string }[] = [
  { id: "all", label: "全部" },
  { id: "notes", label: "随记" },
  { id: "thoughts", label: "思考" },
  { id: "sediment", label: "沉淀" },
  { id: "pits", label: "小插曲" },
  { id: "toys", label: "小玩意" },
];

function plain(text: string) {
  return text
    .replace(/^---[\s\S]*?---/, "")
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/!\[[^\]]*]\([^)]*\)/g, " ")
    .replace(/\[([^\]]*)]\([^)]*\)/g, "$1")
    .replace(/^\s*[-*+]\s+/gm, "")
    .replace(/[#>*_`~]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function clip(text: string, size = 92) {
  const value = plain(text);
  if (value.length <= size) return value;
  return `${value.slice(0, size).trim()}…`;
}

export async function buildSearchIndex(): Promise<SearchItem[]> {
  const [notes, thoughts, pits] = await Promise.all([
    getCollection("notes"),
    getCollection("thoughts"),
    getCollection("pits"),
  ]);

  const items: SearchItem[] = [];

  for (const entry of notes) {
    const body = plain(entry.body ?? "");
    items.push({
      id: `notes:${entry.id}`,
      section: "notes",
      sectionLabel: "随记",
      title: entry.data.title,
      description: entry.data.summary || clip(body) || entry.data.title,
      body,
      href: withBase(`/notes/${entry.id}/`),
    });
  }

  for (const lane of alongLanes) {
    lane.items.forEach((slip, index) => {
      const title = slip.title || clip(slip.body, 28) || lane.title;
      items.push({
        id: `notes:${lane.id}:${index}`,
        section: "notes",
        sectionLabel: "随记",
        title,
        description: clip(slip.body) || slip.by,
        body: plain(`${slip.title ?? ""} ${slip.body} ${slip.by}`),
        href: withBase(`/notes/along/${lane.id}/`),
      });
    });
  }

  thoughtSparks.forEach((spark, index) => {
    const body = plain([spark.en, spark.body ?? "", ...(spark.items ?? [])].join(" "));
    items.push({
      id: `thoughts:spark:${index}`,
      section: "thoughts",
      sectionLabel: "思考",
      title: spark.zh,
      description: spark.body || spark.en,
      body,
      href: withBase("/thoughts/"),
    });
  });

  for (const entry of thoughts) {
    const body = plain(entry.body ?? "");
    items.push({
      id: `thoughts:${entry.id}`,
      section: "thoughts",
      sectionLabel: "思考",
      title: entry.data.title,
      description: entry.data.summary || clip(body) || entry.data.title,
      body,
      href: withBase(`/thoughts/${entry.id}/`),
    });
  }

  for (const skill of sedimentSkills) {
    items.push({
      id: `sediment:${skill.slug}`,
      section: "sediment",
      sectionLabel: "沉淀",
      title: skill.name,
      description: skill.summary,
      body: `${skill.name} ${skill.slug} ${skill.summary}`,
      href: withBase(`/sediment/${skill.slug}/`),
    });
  }

  for (const entry of pits) {
    const body = plain(entry.body ?? "");
    items.push({
      id: `pits:${entry.id}`,
      section: "pits",
      sectionLabel: "小插曲",
      title: entry.data.title,
      description: entry.data.summary || clip(body) || entry.data.title,
      body,
      href: withBase(`/pits/${entry.id}/`),
    });
  }

  items.push(
    {
      id: "toys:qr",
      section: "toys",
      sectionLabel: "小玩意",
      title: "二维码生成",
      description: "把一段链接做成二维码。",
      body: "QR CODE 二维码生成 链接",
      href: withBase("/toys/"),
    },
    {
      id: "toys:pdf",
      section: "toys",
      sectionLabel: "小玩意",
      title: "转成 PDF",
      description: "把文字或笔记转成 PDF。",
      body: "TO PDF 转成 PDF 笔记",
      href: withBase("/toys/"),
    },
  );

  return items;
}
