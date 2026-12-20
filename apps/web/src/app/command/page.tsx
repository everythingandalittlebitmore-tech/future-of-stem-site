import { permanentRedirect } from "next/navigation";

export default function CommandRedirectPage() {
  permanentRedirect("/tools/semester-command-center");
}