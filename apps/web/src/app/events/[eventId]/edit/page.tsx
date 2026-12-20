import { permanentRedirect } from "next/navigation";

export default function EventEditRedirectPage() {
  permanentRedirect("/tools/semester-command-center");
}