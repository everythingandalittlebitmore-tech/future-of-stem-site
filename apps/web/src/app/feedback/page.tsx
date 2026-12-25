import { FeedbackScreen } from "@/components/forms/feedback-screen";
import { SitePage } from "@/components/site/page";
import { metadataFor } from "@/lib/site";
import "@/styles/screen.css";

export const metadata = metadataFor("/feedback");

export default function FeedbackPage() {
  return <SitePage cta="quiet" className="screen-light p-feedback"><FeedbackScreen /></SitePage>;
}
