"use client";

import Link from "next/link";
import { Lost } from "@/components/site/lost";

export default function ErrorPage({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <Lost title="That didn’t load" line="It’s on our end, not yours. Trying again usually works.">
      <button type="button" className="btn" onClick={reset}>Try again</button>
      <Link className="txt" href="/">Go to the home page</Link>
    </Lost>
  );
}
