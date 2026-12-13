import Link from "next/link";
import { RandomNotFound } from "@/components/random-not-found";

export default function NotFound() {
  return (
    <>
      <noscript>
        <main className="mx-auto max-w-xl px-5 py-24">
          <h1 className="font-serif text-5xl">Page not found</h1>
          <Link href="/" className="mt-6 inline-block underline">Go home</Link>
        </main>
      </noscript>
      <RandomNotFound />
    </>
  );
}
