import type { SemesterCommandCenterBackupV1, SourceReference } from "./types";

export interface VerificationViewItem {
  key: string;
  title: string;
  detail: string;
}

export function verificationItems(model: SemesterCommandCenterBackupV1): VerificationViewItem[] {
  const seen = new Set<string>();
  const items: VerificationViewItem[] = [];

  for (const issue of model.issues) {
    if (issue.resolved) continue;
    addVerificationItem(items, seen, {
      key: issue.id,
      title: issue.title,
      detail: issue.detail,
    });
  }

  model.unresolved.forEach((detail, index) => {
    addVerificationItem(items, seen, {
      key: `unresolved-${index}-${detail}`,
      title: "Information remains unresolved",
      detail,
    });
  });

  return items;
}

export function sourceReferenceLabel(reference: SourceReference): string {
  return `${reference.fileName}${reference.page ? ` page ${reference.page}` : ""}`;
}

export function sourceReferenceSummary(references: SourceReference[]): string {
  return references.length
    ? references.map(sourceReferenceLabel).join("; ")
    : "Source needs verification";
}

function addVerificationItem(
  items: VerificationViewItem[],
  seen: Set<string>,
  item: VerificationViewItem,
): void {
  const fingerprint = item.detail.trim().toLocaleLowerCase();
  if (!fingerprint || seen.has(fingerprint)) return;
  seen.add(fingerprint);
  items.push(item);
}
