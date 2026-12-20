import { permanentRedirect } from "next/navigation";

export default function CourseEditRedirectPage() {
  permanentRedirect("/tools/semester-command-center");
}