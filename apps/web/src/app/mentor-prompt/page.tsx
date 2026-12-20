import { permanentRedirect } from "next/navigation";

type MentorPromptPageProps = {
  searchParams?: Promise<Record<string, string | string[] | undefined>>;
};

export default async function MentorPromptRedirectPage({ searchParams }: MentorPromptPageProps) {
  const params = (await searchParams) ?? {};
  const query = new URLSearchParams();

  for (const [key, value] of Object.entries(params)) {
    const first = Array.isArray(value) ? value[0] : value;
    if (typeof first === "string" && first.length > 0) {
      query.set(key, first);
    }
  }

  const suffix = query.toString();
  permanentRedirect(suffix ? `/ask?${suffix}` : "/ask");
}
