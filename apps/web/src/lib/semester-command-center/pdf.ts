import type { SemesterCommandCenterBackupV1 } from "./types";

const packetPdfCache = new WeakMap<SemesterCommandCenterBackupV1, Promise<Blob>>();

export async function generatePacketPdf(model: SemesterCommandCenterBackupV1): Promise<Blob> {
  const cached = packetPdfCache.get(model);
  if (cached) return cached;

  const pending = import("./pdf-lib-renderer").then(({ generatePdfLibPacket }) =>
    generatePdfLibPacket(model),
  );
  packetPdfCache.set(model, pending);

  try {
    return await pending;
  } catch (error) {
    packetPdfCache.delete(model);
    throw error;
  }
}
