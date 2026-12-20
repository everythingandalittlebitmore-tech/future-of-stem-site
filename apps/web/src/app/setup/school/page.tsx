import { permanentRedirect } from "next/navigation";

export default function SchoolSetupRedirectPage() {
  permanentRedirect("/tools/semester-command-center");
}