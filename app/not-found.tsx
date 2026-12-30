import type { Metadata } from "next";
import Link from "next/link";
import { PosterMessage, posterButton } from "@/components/brand/poster-message";

export const metadata: Metadata = { title: "Page not found", robots: { index: false } };

export default function NotFound() {
  return (
    <PosterMessage word="404" title="This page doesn’t exist" text="The link may be old, or the lab isn’t open yet.">
      <Link href="/learn" className={`mt-7 ${posterButton}`}>
        See the labs
      </Link>
    </PosterMessage>
  );
}
