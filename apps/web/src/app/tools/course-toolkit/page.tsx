import { permanentRedirect } from "next/navigation";

export default function CourseToolkitRedirectPage() {
  permanentRedirect("/tools/semester-command-center");
}