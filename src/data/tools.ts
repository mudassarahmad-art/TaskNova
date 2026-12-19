import {
  AlignLeft,
  Braces,
  FileText,
  Image,
  BriefcaseBusiness,
  Wrench,
  Wallet,
  TextCursorInput
} from "lucide-react";

import type { LucideIcon } from "lucide-react";

export const categories = [
  {
    id: "documents",
    name: "Document Arena",
    shortName: "Documents",
    color: "#ad91ff",
    icon: FileText
  },
  {
    id: "images",
    name: "Image Lab",
    shortName: "Images",
    color: "#51dff5",
    icon: Image
  },
  {
    id: "career",
    name: "Career Center",
    shortName: "Career",
    color: "#86a7ff",
    icon: BriefcaseBusiness
  },
  {
    id: "text",
    name: "Productivity Workshop",
    shortName: "Productivity",
    color: "#55e6b0",
    icon: Wrench
  },
  {
    id: "business",
    name: "Business HQ",
    shortName: "Business",
    color: "#ffcb7e",
    icon: Wallet
  }
] as const;

export type CategoryId =
  (typeof categories)[number]["id"];

export interface ToolDefinition {
  id: string;
  name: string;
  category: CategoryId;
  description: string;
  keywords: string[];
  icon: LucideIcon;
  xp: number;
  guide: string;
  example: string;
}

export const tools = [
  {
    id: "word-counter",
    name: "Word & Character Counter",
    category: "text",
    description:
      "Measure words, characters, paragraphs and estimated reading time.",
    keywords: [
      "count words",
      "essay length",
      "reading time",
      "character limit",
      "paragraphs",
      "sentences"
    ],
    icon: TextCursorInput,
    xp: 15,
    guide:
      "Paste or type a passage. The reading dashboard updates immediately. Export a report when you are finished.",
    example:
      "Check whether an assignment is within its word limit or estimate how long an article takes to read."
  },
  {
    id: "text-cleaner",
    name: "Text Cleaner & Formatter",
    category: "text",
    description:
      "Repair messy copied text and compare each transformation.",
    keywords: [
      "remove spaces",
      "duplicate lines",
      "uppercase",
      "lowercase",
      "title case",
      "remove line breaks",
      "clean copied text"
    ],
    icon: AlignLeft,
    xp: 20,
    guide:
      "Paste the original text and select repair operations. Compare the live result before copying or downloading it.",
    example:
      "Remove repeated lines and extra spaces from text copied from a document."
  },
  {
    id: "json-formatter",
    name: "JSON Formatter & Validator",
    category: "text",
    description:
      "Inspect JSON syntax, format structured data or create compact output.",
    keywords: [
      "pretty print",
      "validate json",
      "minify json",
      "json error",
      "format data",
      "developer"
    ],
    icon: Braces,
    xp: 20,
    guide:
      "Enter JSON and select a formatting mode. Syntax errors appear beside the input instead of producing an invalid download.",
    example:
      "Turn a compact API response into readable, indented JSON."
  }
] as const satisfies readonly ToolDefinition[];

export type ToolId = (typeof tools)[number]["id"];

export function getCategory(id: CategoryId) {
  return categories.find(category => category.id === id)!;
}

export function getTool(id: string) {
  return tools.find(tool => tool.id === id);
}

function normalize(value: string): string {
  return value
    .normalize("NFKC")
    .toLocaleLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();
}

export function searchTools(
  query: string,
  category?: CategoryId
) {
  const normalized = normalize(query);

  const terms = normalized
    .split(/\s+/)
    .filter(Boolean);

  return tools
    .filter(tool => !category || tool.category === category)
    .map(tool => {
      const title = normalize(tool.name);

      const searchIndex = normalize([
        tool.name,
        tool.description,
        getCategory(tool.category).name,
        ...tool.keywords
      ].join(" "));

      if (!terms.every(term => searchIndex.includes(term))) {
        return { tool, score: -1 };
      }

      const score =
        (title === normalized ? 100 : 0) +
        (title.startsWith(normalized) ? 30 : 0) +
        terms.reduce(
          (sum, term) => sum + (title.includes(term) ? 10 : 1),
          0
        );

      return { tool, score };
    })
    .filter(result => result.score >= 0)
    .sort((a, b) => b.score - a.score)
    .map(result => result.tool);
}