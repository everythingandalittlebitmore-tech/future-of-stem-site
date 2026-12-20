import { permanentRedirect } from "next/navigation";

export default function SemesterRedirectPage() {
  permanentRedirect("/tools/semester-command-center");
}