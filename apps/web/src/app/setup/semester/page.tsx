import { permanentRedirect } from "next/navigation";

export default function SemesterSetupRedirectPage() {
  permanentRedirect("/tools/semester-command-center");
}