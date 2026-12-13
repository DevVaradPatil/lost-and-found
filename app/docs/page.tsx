import type { Metadata } from "next";
import Link from "next/link";
import { SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: "Install guide",
  description: "Put a Lost & Found 404 page on Next.js, React, or any static host, and make sure it returns a real 404.",
};

const SECTIONS = [
  ["next", "Next.js"],
  ["cli", "shadcn CLI"],
  ["react", "React (Vite, React Router)"],
  ["static", "Static hosts"],
  ["servers", "Nginx and Apache"],
  ["status", "Check it's a real 404"],
  ["customize", "Customizing"],
] as const;

export default function DocsPage() {
  return (
    <main className="mx-auto max-w-3xl px-5 py-16 sm:px-8 sm:py-24">
      <p className="font-mono text-xs tracking-[.14em] text-muted uppercase">Docs</p>
      <h1 className="mt-3 font-serif text-6xl leading-none sm:text-7xl">Install guide</h1>
      <p className="mt-6 text-lg leading-relaxed text-muted">
        Pick a page in the <Link href="/#gallery" className={link}>gallery</Link>, open it, and copy the version you need. Every template
        comes as one self-contained HTML file and as a React component. The CSS is scoped, so it works with or without Tailwind.
      </p>

      <nav aria-label="On this page" className="mt-10 flex flex-wrap gap-2">
        {SECTIONS.map(([id, name]) => (
          <a key={id} href={`#${id}`} className="rounded-full border border-line px-3 py-1 text-sm text-muted transition hover:border-line-strong hover:text-paper">
            {name}
          </a>
        ))}
      </nav>

      <Section id="next" title="Next.js (App Router)">
        <p>
          Save the React version as <code className={code}>components/not-found/NotFound.tsx</code>, then render it from the root
          not-found file. Next.js uses <code className={code}>app/not-found.tsx</code> for every URL that doesn&apos;t match a route, and for
          any <code className={code}>notFound()</code> call.
        </p>
        <Pre>{`// app/not-found.tsx
import NotFound from "@/components/not-found/NotFound";

export default function NotFoundPage() {
  return <NotFound />;
}`}</Pre>
        <p>
          Two templates need a library: Gravity (<code className={code}>matter-js</code>) and Glass (<code className={code}>three</code>,{" "}
          <code className={code}>@react-three/fiber</code>). Their pages list them; the others have no dependencies. The components are
          client components, so they work from a server <code className={code}>not-found.tsx</code> as they are.
        </p>
      </Section>

      <Section id="cli" title="shadcn CLI">
        <p>Any template installs in one line, with its dependencies, in a project set up for shadcn:</p>
        <Pre>{`npx shadcn@latest add ${SITE_URL}/r/pond.json`}</Pre>
        <p>
          That writes <code className={code}>components/not-found/NotFound.tsx</code> and <code className={code}>app/not-found.tsx</code>.
          To use short names, add the registry to <code className={code}>components.json</code> once:
        </p>
        <Pre>{`{
  "registries": {
    "@lostfound": "${SITE_URL}/r/{name}.json"
  }
}`}</Pre>
        <Pre>{`npx shadcn@latest add @lostfound/pond
npx shadcn@latest search @lostfound`}</Pre>
      </Section>

      <Section id="react" title="React (Vite, React Router)">
        <p>Render the component from your catch-all route:</p>
        <Pre>{`import NotFound from "./components/not-found/NotFound";

<Route path="*" element={<NotFound />} />`}</Pre>
        <p>
          A single-page app can&apos;t send a 404 status by itself: the host serves <code className={code}>index.html</code> with a 200 for
          every path. Visitors still see the page, but search engines may index it. If your host lets you, list your real routes and serve
          a 404 for the rest, or put the HTML version in front as a static <code className={code}>404.html</code>.
        </p>
      </Section>

      <Section id="static" title="Static hosts">
        <p>
          Download the HTML version, set the links in its <code className={code}>CONFIG</code> block, and save it as{" "}
          <code className={code}>404.html</code> at the root of what you deploy. These hosts then serve it, with a 404 status, for any
          missing path:
        </p>
        <ul className="mt-4 space-y-2">
          <Item name="Vercel">a <code className={code}>404.html</code> in the output folder of a static site.</Item>
          <Item name="Netlify">a <code className={code}>404.html</code> in the publish folder.</Item>
          <Item name="GitHub Pages">a <code className={code}>404.html</code> at the root of the published branch or folder.</Item>
          <Item name="Cloudflare Pages">a <code className={code}>404.html</code> in the build output.</Item>
          <Item name="Cloudflare Workers">
            static assets with <code className={code}>&quot;not_found_handling&quot;: &quot;404-page&quot;</code> in the assets config.
          </Item>
        </ul>
        <p className="mt-4">
          The page has to work from any depth, so keep links absolute (<code className={code}>/blog</code>, not{" "}
          <code className={code}>blog</code>). Templates that load a library pull it from a pinned CDN URL, so there&apos;s nothing else to
          copy.
        </p>
      </Section>

      <Section id="servers" title="Nginx and Apache">
        <Pre>{`# nginx: inside your server block
error_page 404 /404.html;
location = /404.html {
  internal;
}`}</Pre>
        <Pre>{`# Apache: .htaccess or the vhost config
ErrorDocument 404 /404.html`}</Pre>
      </Section>

      <Section id="status" title="Check it's a real 404">
        <p>
          A pretty page served with a 200 tells search engines the missing URL exists. Request a path that doesn&apos;t exist and look at the
          first line:
        </p>
        <Pre>{`curl -I https://your-site.com/this-does-not-exist
# HTTP/2 404`}</Pre>
        <p>
          On Windows PowerShell, type <code className={code}>curl.exe</code> instead of <code className={code}>curl</code>. Every HTML
          template also carries <code className={code}>&lt;meta name=&quot;robots&quot; content=&quot;noindex&quot;&gt;</code> as a
          backstop, and Next.js adds the same tag to its not-found pages.
        </p>
      </Section>

      <Section id="customize" title="Customizing">
        <p>
          In the HTML version, everything you&apos;d want to change sits in the <code className={code}>CONFIG</code> block at the top of the
          script: where Home goes, the title, the list of links. The React version takes the same things as props, with the same defaults,
          listed on each template&apos;s page:
        </p>
        <Pre>{`<NotFound homeHref="/" links={[{ label: "Blog", href: "/blog" }]} />`}</Pre>
        <p>
          Every template respects <code className={code}>prefers-reduced-motion</code> and keeps its Home link visible, so you can restyle it
          freely without breaking the way back.
        </p>
      </Section>
    </main>
  );
}

const link = "text-paper underline decoration-line-strong underline-offset-4 transition hover:decoration-accent";
const code = "rounded bg-ink-3 px-1.5 py-0.5 font-mono text-[.85em] text-paper";

function Section({ id, title, children }: { id: string; title: string; children: React.ReactNode }) {
  return (
    <section id={id} className="mt-16 scroll-mt-20 border-t border-line pt-10 leading-relaxed text-muted [&>p+p]:mt-4">
      <h2 className="mb-4 font-serif text-4xl text-paper">{title}</h2>
      {children}
    </section>
  );
}

function Pre({ children }: { children: string }) {
  return (
    <pre className="my-5 overflow-x-auto rounded-xl border border-line bg-[#0e0e10] p-5 font-mono text-[13px] leading-relaxed text-paper/85">
      {children}
    </pre>
  );
}

function Item({ name, children }: { name: string; children: React.ReactNode }) {
  return (
    <li className="flex gap-3">
      <span aria-hidden="true" className="text-accent">→</span>
      <span>
        <strong className="font-medium text-paper">{name}:</strong> {children}
      </span>
    </li>
  );
}
