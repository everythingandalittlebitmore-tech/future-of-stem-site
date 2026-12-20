import { permanentRedirect } from "next/navigation";

export default function WorkspacePrintRedirectPage() {
  permanentRedirect("/tools/semester-command-center");
}