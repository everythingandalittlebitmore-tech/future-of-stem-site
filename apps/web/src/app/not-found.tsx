import Link from "next/link";
import { Lost } from "@/components/site/lost";

export const metadata = { title: "Page not found | Future of STEM" };

export default function NotFound() {
  return (
    <Lost title="This page wandered off" line="The link might be old, or have a typo in it.">
      <Link className="btn" href="/">Go to the home page</Link>
      <Link className="txt" href="/request">Request a talk</Link>
      <Link className="txt" href="/majors">Look through majors</Link>
    </Lost>
  );
}
