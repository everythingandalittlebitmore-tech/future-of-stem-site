import "server-only";
import { z } from "zod";
import { schoolMajorDirectoryBySchool } from "@/content/school-major-directory";
import configuredAssignments from "./ask-cc-assignments.json";

export type AskAssignments = Readonly<Record<string, string>>;
export const clemsonAskAssignments: AskAssignments = Object.freeze(configuredAssignments);
const majors = schoolMajorDirectoryBySchool.clemson;
const expectedIds = new Set(["general", ...majors.map((major) => major.id)]);
const emailSchema = z.string().trim().email().max(180);

export function validateAskAssignments(assignments: AskAssignments): void {
  const ids = Object.keys(assignments);
  if (ids.length !== expectedIds.size || ids.some((id) => !expectedIds.has(id))) {
    throw new Error("Ask assignments must cover every current Clemson major and General exactly once.");
  }
  for (const id of expectedIds) emailSchema.parse(assignments[id]);
}

export function getClemsonAskArea(answerAreaId?: string) {
  const major = majors.find((candidate) => candidate.id === answerAreaId?.trim().toLowerCase());
  return major ? { id: major.id, label: major.officialName } : { id: "general", label: "General / Not sure" };
}

function uniqueEmails(addresses: string[]) {
  const seen = new Set<string>();
  return addresses.filter((address) => {
    const key = address.toLowerCase();
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

export function getClemsonAskRecipients(
  inbox: string,
  replyEmail: string,
  answerAreaId?: string,
  assignments: AskAssignments = clemsonAskAssignments,
) {
  validateAskAssignments(assignments);
  const to = emailSchema.parse(inbox);
  const asker = emailSchema.parse(replyEmail);
  const area = getClemsonAskArea(answerAreaId);
  const responder = emailSchema.parse(assignments[area.id]);
  return {
    to: [to],
    cc: responder.toLowerCase() === to.toLowerCase() ? [] : [responder],
    reply_to: uniqueEmails([asker, to]),
    responder,
  };
}
