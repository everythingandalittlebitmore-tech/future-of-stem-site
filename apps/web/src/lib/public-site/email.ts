export const fosMentorInbox = process.env.NEXT_PUBLIC_FOS_MENTOR_EMAIL?.trim() ?? "";
export const contactEndpoint = "/api/contact";

export function buildMailtoHref(subject: string, body: string) {
  const to = fosMentorInbox ? encodeURIComponent(fosMentorInbox) : "";
  return `mailto:${to}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

export function isFosInboxConfigured() {
  return fosMentorInbox.length > 0;
}
