// Shared by server and client components: keep this file tiny (no template data).
// labels.json is also what scripts/build-templates.mjs checks each meta.json against.
import groups from "./labels.json";

const LABELS: Record<string, string> = Object.assign({}, ...Object.values(groups));
const ORDER = Object.keys(LABELS);

export const label = (value: string) => LABELS[value] ?? value;
export const byLabelOrder = (a: string, b: string) => ORDER.indexOf(a) - ORDER.indexOf(b);
export const kb = (bytes: number) => `${(bytes / 1024).toFixed(1)} KB`;
export const weightLabel = (deps: string[], bytes: number) =>
  `${deps.length ? `${deps.length} dep${deps.length > 1 ? "s" : ""}` : "0 deps"} · ${kb(bytes)}`;

export type Summary = {
  slug: string;
  name: string;
  description: string;
  tier: string;
  vibe: string[];
  tech: string[];
  interaction: string;
  deps: string[];
  weight: number;
  /** Has a poster at /posters/<slug>.jpg (npm run posters). */
  poster: boolean;
};
