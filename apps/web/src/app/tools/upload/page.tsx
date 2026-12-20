import { permanentRedirect } from "next/navigation";

export default function UploadToolkitRedirectPage() {
  permanentRedirect("/tools/semester-command-center");
}