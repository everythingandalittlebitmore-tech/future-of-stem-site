import { permanentRedirect } from "next/navigation";

export default function FileDropRedirectPage() {
  permanentRedirect("/tools/semester-command-center");
}