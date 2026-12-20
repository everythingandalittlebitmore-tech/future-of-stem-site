import { permanentRedirect } from "next/navigation";

export default function ReviewBoardRedirectPage() {
  permanentRedirect("/tools/semester-command-center");
}