/** What counts as an email address. The forms and the server use this same rule, so the page never says yes to one the server turns away. */
export const EMAIL = /^(?!\.)(?!.*\.\.)[A-Za-z0-9_'+\-.]*[A-Za-z0-9_+-]@(?:[A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?\.)+[A-Za-z]{2,}$/;

/** Fixes what copying and pasting adds: "Dana <dana@school.org>", "(dana@school.org)", "mailto:", spaces, a full stop at the end. */
export function tidyEmail(value: string) {
  const inside = value.match(/<([^<>]+@[^<>]+)>/)?.[1] ?? value;
  return inside.replace(/\s+/g, "").replace(/^[<([{"'“‘]+/, "").replace(/^mailto:/i, "").replace(/[>)\]}"'”’.,;:/\\]+$/, "");
}
