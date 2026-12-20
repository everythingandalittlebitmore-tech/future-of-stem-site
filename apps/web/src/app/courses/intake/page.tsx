import { permanentRedirect } from "next/navigation";

export default function CourseIntakeRedirectPage() {
  permanentRedirect("/tools/semester-command-center");
}