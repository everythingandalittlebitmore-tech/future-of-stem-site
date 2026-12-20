import { permanentRedirect } from "next/navigation";

export default function ExportsRedirectPage() {
  permanentRedirect("/tools/semester-command-center");
}