// Server-only: this pulls in every template's code. Pass `summaries` to client components.
import raw from "./templates.json";
import type { Summary } from "./labels";

export type CodeFile = { name: string; lang: string; code: string; html: string };

export type Template = Summary & {
  added: string;
  devDeps?: string[];
  props: { name: string; default: string; description: string }[];
  inspiredBy: { label: string; url: string }[];
  files: { html: CodeFile[]; react: CodeFile[]; tailwind: CodeFile[] | null; next: CodeFile };
};

export const templates = raw as unknown as Template[];

export const summaries: Summary[] = templates.map(
  ({ slug, name, description, tier, vibe, tech, interaction, deps, weight, poster }) => ({
    slug, name, description, tier, vibe, tech, interaction, deps, weight, poster,
  }),
);
