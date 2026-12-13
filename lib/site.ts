// Where the site lives. On Vercel the production URL is filled in automatically;
// elsewhere set NEXT_PUBLIC_SITE_URL. scripts/build-templates.mjs reads the same variables.
const vercelUrl = process.env.VERCEL_PROJECT_PRODUCTION_URL;
export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? (vercelUrl ? `https://${vercelUrl}` : "http://localhost:3000");

// The GitHub repo, e.g. "https://github.com/you/lost-and-found". GitHub links stay hidden until it's set.
export const REPO_URL: string | null = process.env.NEXT_PUBLIC_REPO_URL ?? null;
