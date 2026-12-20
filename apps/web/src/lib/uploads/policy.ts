export const courseFileImportPolicy = {
  maxBytes: 2 * 1024 * 1024,
  allowedExtensions: [".pdf", ".docx", ".txt", ".md", ".csv"],
  allowedMimeTypes: [
    "application/pdf",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    "text/plain",
    "text/markdown",
    "text/csv",
    "application/vnd.ms-excel",
    "",
  ],
} as const;

export function isAllowedCourseImportFile(file: { name: string; type: string; size: number }) {
  const lowerName = file.name.toLowerCase();
  const hasAllowedExtension = courseFileImportPolicy.allowedExtensions.some((extension) =>
    lowerName.endsWith(extension),
  );
  const hasAllowedType = courseFileImportPolicy.allowedMimeTypes.includes(
    file.type as (typeof courseFileImportPolicy.allowedMimeTypes)[number],
  );

  return file.size > 0 && file.size <= courseFileImportPolicy.maxBytes && hasAllowedExtension && hasAllowedType;
}
