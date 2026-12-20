"use client";

import {
  CheckCircle2,
  ClipboardCopy,
  Download,
  ExternalLink,
  FileArchive,
  FileCheck2,
  LockKeyhole,
  RefreshCcw,
  Sparkles,
  UserRoundCheck,
  UserRoundX,
} from "lucide-react";
import { useState } from "react";
import { approvedTrustCopy, publicTerminology } from "@/content/public-copy";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  buildAiPacketBundle,
  buildProviderPrompt,
  buildRepairPrompt,
  generateAiPacketZip,
} from "@/lib/semester-command-center/ai-packet";
import { downloadBlob } from "@/lib/semester-command-center/exports";
import type {
  AiHandoffMode,
  AiPacketBundleResult,
  AiPacketProgress,
  ProcessedFile,
  SemesterSettings,
} from "@/lib/semester-command-center/types";
import { cn } from "@/lib/utils";
import { PdfPacketPreview } from "./pdf-packet-preview";

interface AiHandoffStageProps {
  settings: SemesterSettings;
  files: ProcessedFile[];
  activePartIndex: number;
  onBundleReady: (mode: AiHandoffMode, partCount: number) => void;
  onMessage: (message: string) => void;
  onError: (message: string) => void;
}

export function AiHandoffStage({
  settings,
  files,
  activePartIndex,
  onBundleReady,
  onMessage,
  onError,
}: AiHandoffStageProps) {
  const [bundle, setBundle] = useState<AiPacketBundleResult>();
  const [progress, setProgress] = useState<AiPacketProgress>();
  const [buildingMode, setBuildingMode] = useState<AiHandoffMode>();
  const [copied, setCopied] = useState("");
  const knownSourcePages = files.reduce((total, file) => total + (file.pageCount || 0), 0);
  const filesWithoutPageCounts = files.filter((file) => !file.pageCount).length;

  async function build(mode: AiHandoffMode) {
    setBuildingMode(mode);
    setBundle(undefined);
    setCopied("");
    onError("");
    try {
      const result = await buildAiPacketBundle(mode, settings, files, setProgress);
      setBundle(result);
      onBundleReady(mode, result.parts.length);
      onMessage(mode === "gemini"
        ? `Your ${result.parts[0].pageCount}-page Gemini packet is ready. ${approvedTrustCopy.pageCount}`
        : `Your no-sign-in handoff is ready in ${result.parts.length} packet${result.parts.length === 1 ? "" : "s"}. ${approvedTrustCopy.pageCount}`);
    } catch (caught) {
      onError(caught instanceof Error ? caught.message : "The local PDF packet could not be created.");
    } finally {
      setBuildingMode(undefined);
    }
  }

  async function copyText(value: string, label: string) {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(label);
      onMessage(`${label} copied. Paste it after attaching the PDF.`);
    } catch {
      onError("Clipboard access was blocked. Select and copy the troubleshooting prompt manually.");
    }
  }

  const activePart = bundle?.parts[Math.min(activePartIndex, Math.max(bundle.parts.length - 1, 0))];

  return (
    <div className="space-y-5">
      <Card className="border-2 border-fos-ink/15 shadow-none">
        <CardHeader>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <CardTitle>1. Choose how to process the packet</CardTitle>
              <CardDescription className="mt-2">Both paths use a real combined PDF created privately on this device, with schedule evidence clearly separated from syllabi. Choose an outside artificial intelligence (AI) service only when you are ready.</CardDescription>
            </div>
            <Badge variant="secondary" className="gap-1"><LockKeyhole className="h-3.5 w-3.5" />$0 local compilation</Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-3">
          <p className="text-xs leading-5 text-muted-foreground">Gemini: {approvedTrustCopy.geminiAccess} Duck.ai: {approvedTrustCopy.duckPacketLimit}</p>
          <div className="grid grid-cols-2 gap-2 sm:gap-3" data-testid="ai-provider-choices">
            <ProviderChoice
              recommended
              active={buildingMode === "gemini" || bundle?.mode === "gemini"}
              icon={UserRoundCheck}
              title="Gemini"
              eyebrow="Sign-in option"
              description="One complete PDF - no Future of STEM fee"
              accessibleLabel="Build Gemini packet"
              loading={buildingMode === "gemini"}
              disabled={Boolean(buildingMode)}
              onBuild={() => void build("gemini")}
            />
            <ProviderChoice
              active={buildingMode === "duck" || bundle?.mode === "duck"}
              icon={UserRoundX}
              title="Duck.ai"
              eyebrow="No sign-in"
              description="Free-tier packets: 15 pages maximum"
              accessibleLabel="Build no-sign-in packets"
              loading={buildingMode === "duck"}
              disabled={Boolean(buildingMode)}
              onBuild={() => void build("duck")}
            />
          </div>
          <details className="group border-2 border-fos-ink/10 bg-fos-cream p-3 sm:p-4">
            <summary className="cursor-pointer list-none text-sm font-extrabold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-fos-primary focus-visible:ring-offset-2">
              <span className="flex flex-wrap items-center justify-between gap-2">
                <span>Files ready to compile</span>
                <span className="font-mono text-xs font-bold text-fos-primary">
                  {files.length} file{files.length === 1 ? "" : "s"} · {knownSourcePages} {filesWithoutPageCounts ? "known " : ""}page{knownSourcePages === 1 ? "" : "s"}
                </span>
              </span>
            </summary>
            <ul className="mt-2 grid gap-1.5 text-sm sm:grid-cols-2">
              {files.map((file) => <li key={file.id} className="flex items-center justify-between gap-3"><span className="min-w-0 truncate font-bold">{file.fileName}</span><span className="shrink-0 font-mono text-xs text-muted-foreground">{file.pageCount ? file.pageCount + " page" + (file.pageCount === 1 ? "" : "s") : "page count pending"}</span></li>)}
            </ul>
          </details>
        </CardContent>
      </Card>

      {buildingMode && progress ? (
        <Card className="border-2 border-fos-primary/30 bg-fos-mint/10 shadow-none">
          <CardContent className="p-5">
            <div className="flex items-center justify-between gap-4 text-sm font-bold">
              <span>{progress.label}</span>
              <span className="font-mono">{progress.completed} / {progress.total}</span>
            </div>
            <progress className="mt-3 h-3 w-full accent-fos-primary" max={progress.total} value={progress.completed} aria-label={progress.label} />
            <p className="mt-3 text-xs leading-5 text-muted-foreground">Pages are being copied in browser memory. Nothing is being uploaded.</p>
          </CardContent>
        </Card>
      ) : null}

      {bundle && activePart ? (
        <Card className="border-2 border-fos-primary bg-white shadow-[6px_6px_0_rgba(0,107,99,0.16)]">
          <CardHeader>
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <CardTitle>Your {publicTerminology.artificialIntelligence.short} packet is ready</CardTitle>
                  <Badge className="gap-1"><FileCheck2 className="h-3.5 w-3.5" />{approvedTrustCopy.pageCount}</Badge>
                </div>
                <CardDescription className="mt-2">
                  {bundle.mode === "gemini"
                    ? `${activePart.pageCount} pages containing all ${bundle.totalSourcePages} source pages.`
                    : bundle.parts.length === 1
                      ? `${activePart.pageCount} pages, within Duck.ai's 15-page limit.`
                      : `Packet ${activePart.partNumber} of ${activePart.partCount}; every packet is 15 pages or fewer.`}
                </CardDescription>
              </div>
              <Button type="button" variant="outline" onClick={() => void build(bundle.mode)} disabled={Boolean(buildingMode)}>
                <RefreshCcw className="h-4 w-4" />Regenerate
              </Button>
            </div>
          </CardHeader>
          <CardContent className="space-y-5">
            {bundle.warnings.map((warning) => <Alert key={warning} variant="destructive"><AlertTitle>Provider limit</AlertTitle><AlertDescription>{warning}</AlertDescription></Alert>)}
            {bundle.mode === "duck" && bundle.parts.length > 1 ? (
              <div className="grid gap-2 sm:grid-cols-2">
                {bundle.parts.map((part, index) => (
                  <div key={part.id} className={cn("flex items-center justify-between gap-3 border-2 p-3", index === activePartIndex ? "border-fos-primary bg-fos-mint/15" : "border-fos-ink/10")}>
                    <div><p className="font-bold">Packet {part.partNumber} of {part.partCount}</p><p className="text-xs text-muted-foreground">{part.pageCount} pages / source pages {part.sourcePageStart}-{part.sourcePageEnd}</p></div>
                    <Button type="button" size="sm" variant="outline" onClick={() => downloadBlob(part.blob, part.fileName)}><Download className="h-4 w-4" />PDF</Button>
                  </div>
                ))}
              </div>
            ) : null}

            <PdfPacketPreview key={activePart.id} blob={activePart.blob} expectedPages={activePart.pageCount} />

            <div className="grid gap-2 sm:grid-cols-2">
              <Button size="lg" type="button" onClick={() => downloadBlob(activePart.blob, activePart.fileName)}><Download className="h-4 w-4" />Download {bundle.parts.length > 1 ? `Packet ${activePart.partNumber}` : "Combined PDF"}</Button>
              {bundle.parts.length > 1 ? <Button size="lg" type="button" variant="outline" onClick={() => void generateAiPacketZip(bundle).then((blob) => downloadBlob(blob, `${fileSafe(settings.termName)}-duck-packets.zip`))}><FileArchive className="h-4 w-4" />Download all packets</Button> : null}
            </div>

            <div className="border-2 border-fos-ink/10 bg-fos-cream p-4">
              <p className="font-extrabold">Then attach the PDF and paste this short prompt</p>
              <p className="mt-2 text-sm leading-6 text-fos-ink/75">The instructions and JSON contract are also embedded on pages 1-2, so the AI has a complete, explicit task.</p>
              <div className="mt-4 grid gap-2 sm:grid-cols-2">
                <Button type="button" onClick={() => void copyText(buildProviderPrompt(bundle.mode, activePart.partNumber, activePart.partCount, settings), "AI prompt")}>
                  {copied === "AI prompt" ? <CheckCircle2 className="h-4 w-4" /> : <ClipboardCopy className="h-4 w-4" />}Copy AI Prompt
                </Button>
                <Button type="button" variant="outline" asChild>
                  <a href={bundle.mode === "gemini" ? "https://gemini.google.com/app" : "https://duck.ai"} target="_blank" rel="noreferrer">
                    Open {bundle.mode === "gemini" ? "Gemini" : "Duck.ai"}<ExternalLink className="h-4 w-4" />
                  </a>
                </Button>
              </div>
              <details className="mt-4 border-t pt-3 text-sm">
                <summary className="cursor-pointer font-bold">If the AI adds commentary or invalid JSON</summary>
                <p className="mt-2 leading-6 text-muted-foreground">{buildRepairPrompt()}</p>
                <Button type="button" size="sm" variant="outline" className="mt-3" onClick={() => void copyText(buildRepairPrompt(), "Repair prompt")}><Sparkles className="h-4 w-4" />Copy repair prompt</Button>
              </details>
            </div>

            <Alert className="border-2 border-fos-gold/50 bg-fos-gold/10">
              <LockKeyhole className="h-4 w-4" />
              <AlertTitle>External AI privacy check</AlertTitle>
              <AlertDescription>Packet creation is local and free. Uploading begins only when you choose an outside AI. Use synthetic or non-sensitive files when testing, and review that provider&apos;s current privacy controls.</AlertDescription>
            </Alert>
          </CardContent>
        </Card>
      ) : null}
    </div>
  );
}

function ProviderChoice({
  recommended,
  active,
  icon: Icon,
  title,
  eyebrow,
  description,
  accessibleLabel,
  loading,
  disabled,
  onBuild,
}: {
  recommended?: boolean;
  active: boolean;
  icon: typeof Sparkles;
  title: string;
  eyebrow: string;
  description: string;
  accessibleLabel: string;
  loading: boolean;
  disabled: boolean;
  onBuild: () => void;
}) {
  return (
    <button
      type="button"
      aria-label={accessibleLabel}
      aria-pressed={active}
      className={cn(
        "relative min-w-0 border-2 p-3 text-left transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-fos-primary focus-visible:ring-offset-2 disabled:cursor-wait disabled:opacity-70 sm:p-4",
        active ? "border-fos-primary bg-fos-mint/20 shadow-[3px_3px_0_rgba(0,107,99,0.14)]" : recommended ? "border-fos-primary/45 bg-fos-cream hover:border-fos-primary" : "border-fos-ink/15 bg-white hover:border-fos-primary/60",
      )}
      disabled={disabled}
      onClick={onBuild}
    >
      <span className="flex min-w-0 items-start justify-between gap-2">
        <Icon className="h-5 w-5 shrink-0 text-fos-primary sm:h-6 sm:w-6" />
        {recommended ? <Badge className="max-w-full px-1.5 py-0 text-[9px] uppercase sm:px-2 sm:text-[10px]">Recommended</Badge> : null}
      </span>
      <span className="mt-2 block truncate text-base font-extrabold sm:text-lg">{title}</span>
      <span className="mt-0.5 block text-xs font-bold text-fos-primary sm:text-sm">{loading ? "Building packet…" : eyebrow}</span>
      <span className="mt-1 block text-[11px] leading-4 text-fos-ink/65 sm:text-xs">{description}</span>
    </button>
  );
}

function fileSafe(value: string): string {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "semester";
}
