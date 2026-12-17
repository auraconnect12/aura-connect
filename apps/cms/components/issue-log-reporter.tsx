"use client";

import * as React from "react";
import { usePathname } from "next/navigation";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  Alert02Icon,
  CheckmarkCircle02Icon,
  Upload01Icon,
} from "@hugeicons/core-free-icons";
import { Badge } from "@workspace/ui/components/badge";
import { Button } from "@workspace/ui/components/button";
import { Input } from "@workspace/ui/components/input";
import { Label } from "@workspace/ui/components/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@workspace/ui/components/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@workspace/ui/components/tabs";
import { Textarea } from "@workspace/ui/components/textarea";
import { toast } from "@workspace/ui/components/toast";
import { CmsSheet } from "@/components/cms-sheet";
import { DynamicSelectInput } from "@/components/dynamic-select-input";

interface CapturedRuntimeEvent {
  timestamp: string;
  source: "error" | "unhandledrejection" | "console.error";
  message: string;
}

interface StoredIssueLogRow {
  id: string;
  referenceCode: string;
  module: string;
  route: string;
  severity: string;
  title: string;
  emailDispatched: boolean;
  status: string;
  createdAt: string;
}

function resolveModuleFromPath(pathname: string): string {
  if (pathname === "/") return "Overview Dashboard";
  if (pathname.startsWith("/sections")) return "Page Sections Studio";
  if (pathname.startsWith("/forms")) return "Forms & Email Studio";
  if (pathname.startsWith("/settings")) return "Site Settings & Visibility";
  if (pathname.startsWith("/media")) return "Media Library";
  if (pathname.startsWith("/services")) return "Services Catalog / Editor";
  if (pathname.startsWith("/industries")) return "Industries / Editor";
  if (pathname.startsWith("/case-studies")) return "Case Studies / Editor";
  if (pathname.startsWith("/blog")) return "Blog & Insights / Editor";
  if (pathname.startsWith("/team")) return "Leadership Team Directory";
  if (pathname.startsWith("/testimonials")) return "Testimonials Manager";
  if (pathname.startsWith("/careers")) return "Careers & Job Editor";
  if (pathname.startsWith("/applications")) return "Candidate Applications Inbox";
  if (pathname.startsWith("/leads")) return "Contact Leads Inbox";
  return `CMS (${pathname})`;
}

const MODULE_OPTIONS = [
  "Overview Dashboard",
  "Page Sections Studio",
  "Forms & Email Studio",
  "Site Settings & Visibility",
  "Media Library",
  "Services Catalog / Editor",
  "Industries / Editor",
  "Case Studies / Editor",
  "Blog & Insights / Editor",
  "Leadership Team Directory",
  "Testimonials Manager",
  "Careers & Job Editor",
  "Candidate Applications Inbox",
  "Contact Leads Inbox",
];

export function IssueLogReporter({ dbConnected }: { dbConnected: boolean }) {
  const pathname = usePathname() || "/";
  const [open, setOpen] = React.useState(false);
  const [activeTab, setActiveTab] = React.useState<"report" | "history">("report");
  const [capturedErrors, setCapturedErrors] = React.useState<CapturedRuntimeEvent[]>([]);

  const [moduleName, setModuleName] = React.useState(() =>
    resolveModuleFromPath(pathname)
  );
  const [severity, setSeverity] = React.useState("Medium");
  const [title, setTitle] = React.useState("");
  const [description, setDescription] = React.useState("");
  const [stepsToReproduce, setStepsToReproduce] = React.useState("");
  const [extraPayload, setExtraPayload] = React.useState("");
  const [attachmentUrl, setAttachmentUrl] = React.useState("");
  const [uploadingShot, setUploadingShot] = React.useState(false);
  const [submitting, setSubmitting] = React.useState(false);

  const [logsHistory, setLogsHistory] = React.useState<StoredIssueLogRow[]>([]);
  const [loadingHistory, setLoadingHistory] = React.useState(false);
  const shotInputRef = React.useRef<HTMLInputElement>(null);

  React.useEffect(() => {
    setModuleName(resolveModuleFromPath(pathname));
  }, [pathname]);

  // Passively buffer runtime / console errors so any CMS failure auto-attaches to issue logs
  React.useEffect(() => {
    const pushEvent = (
      source: CapturedRuntimeEvent["source"],
      rawMessage: string
    ) => {
      const msg = rawMessage.slice(0, 1200).trim();
      if (!msg) return;
      setCapturedErrors((prev) => [
        {
          timestamp: new Date().toISOString(),
          source,
          message: msg,
        },
        ...prev.slice(0, 24),
      ]);
    };

    const onWindowError = (event: ErrorEvent) => {
      const stack = event.error instanceof Error ? event.error.stack || "" : "";
      pushEvent("error", `${event.message}\n${stack}`);
    };
    const onUnhandledRejection = (event: PromiseRejectionEvent) => {
      const reason =
        event.reason instanceof Error
          ? `${event.reason.message}\n${event.reason.stack || ""}`
          : String(event.reason);
      pushEvent("unhandledrejection", reason);
    };

    const origConsoleError = console.error;
    console.error = (...args: unknown[]) => {
      try {
        const joined = args
          .map((a) =>
            a instanceof Error
              ? `${a.message}\n${a.stack || ""}`
              : typeof a === "object"
                ? JSON.stringify(a)
                : String(a)
          )
          .join(" ");
        pushEvent("console.error", joined);
      } catch {
        // Ignore serialization failures inside diagnostic capture
      }
      origConsoleError.apply(console, args);
    };

    window.addEventListener("error", onWindowError);
    window.addEventListener("unhandledrejection", onUnhandledRejection);
    return () => {
      console.error = origConsoleError;
      window.removeEventListener("error", onWindowError);
      window.removeEventListener("unhandledrejection", onUnhandledRejection);
    };
  }, []);

  async function loadHistory() {
    setLoadingHistory(true);
    try {
      const res = await fetch("/api/issue-logs");
      if (!res.ok) return;
      const json = (await res.json()) as { logs?: StoredIssueLogRow[] };
      if (Array.isArray(json.logs)) {
        setLogsHistory(json.logs);
      }
    } finally {
      setLoadingHistory(false);
    }
  }

  React.useEffect(() => {
    if (open && activeTab === "history") {
      void loadHistory();
    }
  }, [open, activeTab]);

  async function handleScreenshotUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingShot(true);
    try {
      const form = new FormData();
      form.append("file", file);
      form.append("folder", "aura/cms-issue-logs");
      form.append("title", `issue-screenshot-${file.name}`);
      const res = await fetch("/api/media/upload", { method: "POST", body: form });
      const json = (await res.json()) as { error?: string; asset?: { secureUrl: string } };
      if (!res.ok || !json.asset?.secureUrl) {
        toast.add({
          type: "error",
          title: "Upload Notice",
          description: json.error || "Could not upload screenshot.",
        });
        return;
      }
      setAttachmentUrl(json.asset.secureUrl);
      toast.add({
        type: "success",
        title: "Screenshot Attached",
        description: "Screenshot link attached to this issue log.",
      });
    } finally {
      setUploadingShot(false);
      if (shotInputRef.current) shotInputRef.current.value = "";
    }
  }

  const formattedTrace = React.useMemo(() => {
    if (capturedErrors.length === 0) {
      return `No uncaught runtime errors captured on ${pathname}.\nRoute: ${pathname}\nDB Connected: ${dbConnected ? "Yes" : "No"}`;
    }
    return capturedErrors
      .map(
        (ev, idx) =>
          `[${idx + 1}] ${ev.timestamp} (${ev.source})\n${ev.message}`
      )
      .join("\n\n----------------------------------------\n\n");
  }, [capturedErrors, pathname, dbConnected]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    try {
      const viewport =
        typeof window !== "undefined"
          ? `${window.innerWidth}x${window.innerHeight}`
          : "Unknown";
      const userAgent =
        typeof navigator !== "undefined" ? navigator.userAgent : "Unknown";

      const res = await fetch("/api/issue-logs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          module: moduleName,
          route: pathname,
          severity,
          title,
          description,
          stepsToReproduce,
          extraPayload,
          attachmentUrl,
          errorTrace: formattedTrace,
          viewport,
          userAgent,
          dbConnected,
        }),
      });

      const data = (await res.json()) as {
        ok?: boolean;
        error?: string;
        referenceCode?: string;
        recipient?: string;
        emailDispatched?: boolean;
        emailError?: string;
      };

      if (!res.ok || !data.ok) {
        toast.add({
          type: "error",
          title: "Log Submission Failed",
          description: data.error || "Unable to send issue log.",
        });
        return;
      }

      toast.add({
        type: data.emailDispatched ? "success" : "info",
        title: `Issue Log ${data.referenceCode} Created`,
        description: data.emailDispatched
          ? `Diagnostic report & traces emailed directly to ${data.recipient}.`
          : `Saved in database, but email notice reported: ${data.emailError || "Resend key missing."}`,
      });

      setTitle("");
      setDescription("");
      setStepsToReproduce("");
      setExtraPayload("");
      setAttachmentUrl("");
      setOpen(false);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <>
      <Button
        type="button"
        variant="ghost"
        size="sm"
        onClick={() => setOpen(true)}
        title="Report CMS Issue / Create Diagnostic Log"
        className="w-full justify-between gap-2 h-8.5 px-2.5 text-xs text-amber-200/90 hover:text-white hover:bg-white/10 group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:px-0 border border-white/10 bg-white/[0.03]"
      >
        <span className="inline-flex items-center gap-2 min-w-0">
          <HugeiconsIcon icon={Alert02Icon} className="size-3.5 text-amber-400 shrink-0" />
          <span className="truncate group-data-[collapsible=icon]:hidden">
            Create Issue Log
          </span>
        </span>
        {capturedErrors.length > 0 && (
          <span className="rounded-full bg-amber-500/20 text-amber-300 px-1.5 py-0.5 font-mono text-[10px] group-data-[collapsible=icon]:hidden">
            {capturedErrors.length}
          </span>
        )}
      </Button>

      <CmsSheet
        open={open}
        onOpenChange={setOpen}
        eyebrow="Developer Diagnostics • Auto-Email"
        title="Create CMS Issue Log"
        description="Captures the active module, route, data payload, and runtime error trace, and emails a diagnostic report directly to Zain (zain.ali.529001@gmail.com)."
        size="lg"
        footer={
          activeTab === "report" ? (
            <>
              <Button type="button" variant="outline" onClick={() => setOpen(false)}>
                Cancel
              </Button>
              <Button
                type="submit"
                form="cms-issue-log-form"
                disabled={submitting}
                className="bg-primary text-primary-foreground hover:bg-primary-hover"
              >
                {submitting ? "Sending Log & Email..." : "Send Issue Log to Developer"}
              </Button>
            </>
          ) : (
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>
              Close
            </Button>
          )
        }
      >
        <Tabs
          value={activeTab}
          onValueChange={(v) => setActiveTab((v as "report" | "history") || "report")}
          className="w-full"
        >
          <TabsList className="mb-5">
            <TabsTrigger value="report">Report Module Issue</TabsTrigger>
            <TabsTrigger value="history">Sent Logs History</TabsTrigger>
          </TabsList>

          <TabsContent value="report">
            <form id="cms-issue-log-form" onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label>CMS Module</Label>
                  <DynamicSelectInput
                    value={moduleName}
                    onChange={setModuleName}
                    options={MODULE_OPTIONS}
                    placeholder="e.g. Custom Export Module"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>Severity</Label>
                  <Select
                    value={severity}
                    onValueChange={(v) => v && setSeverity(v)}
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Critical">Critical (Blocking)</SelectItem>
                      <SelectItem value="High">High (Broken Action)</SelectItem>
                      <SelectItem value="Medium">Medium (UI / Data Sync)</SelectItem>
                      <SelectItem value="Low">Low (Minor Polish)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-1.5">
                <Label>Issue Title / Summary *</Label>
                <Input
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Custom Hub value did not save on Careers form"
                />
              </div>

              <div className="space-y-1.5">
                <Label>What happened? *</Label>
                <Textarea
                  required
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Describe what you expected vs. what happened inside this CMS module..."
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label>Steps to Reproduce (Optional)</Label>
                  <Textarea
                    rows={2}
                    value={stepsToReproduce}
                    onChange={(e) => setStepsToReproduce(e.target.value)}
                    placeholder="1. Opened module... 2. Clicked save..."
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>Attached Data / Record ID / Notes (Optional)</Label>
                  <Textarea
                    rows={2}
                    value={extraPayload}
                    onChange={(e) => setExtraPayload(e.target.value)}
                    placeholder="Paste record slug, field value, or JSON context..."
                  />
                </div>
              </div>

              <div className="rounded-xl border p-3.5 bg-muted/20 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <Label className="text-xs">Screenshot Attachment (Optional)</Label>
                    <p className="text-[11px] text-muted-foreground">
                      Attach a screenshot so the exact UI bug appears in the email.
                    </p>
                  </div>
                  <div>
                    <input
                      ref={shotInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handleScreenshotUpload}
                      className="hidden"
                    />
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      disabled={uploadingShot}
                      onClick={() => shotInputRef.current?.click()}
                      className="h-8 text-xs gap-1.5"
                    >
                      <HugeiconsIcon icon={Upload01Icon} className="size-3.5" />
                      <span>{uploadingShot ? "Uploading..." : "Upload Screenshot"}</span>
                    </Button>
                  </div>
                </div>
                {attachmentUrl && (
                  <div className="flex items-center justify-between gap-2 text-xs font-mono bg-background border rounded-lg px-2.5 py-1.5">
                    <span className="truncate text-primary">{attachmentUrl}</span>
                    <button
                      type="button"
                      onClick={() => setAttachmentUrl("")}
                      className="text-destructive shrink-0 hover:underline"
                    >
                      Remove
                    </button>
                  </div>
                )}
              </div>

              <div className="rounded-xl border bg-muted/25 p-3.5 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-foreground">
                    Auto-Attached Module Diagnostics
                  </span>
                  <Badge variant="outline" className="font-mono text-[10px]">
                    {capturedErrors.length} console/runtime errors
                  </Badge>
                </div>
                <div className="text-[11px] font-mono text-muted-foreground flex flex-wrap gap-x-4 gap-y-1">
                  <span>Route: {pathname}</span>
                  <span>DB: {dbConnected ? "Connected" : "Preview"}</span>
                  <span>Recipient: zain.ali.529001@gmail.com</span>
                </div>
                <pre className="max-h-32 overflow-y-auto rounded-lg bg-[#0F1523] text-white/85 p-2.5 font-mono text-[10px] leading-relaxed whitespace-pre-wrap break-words">
                  {formattedTrace}
                </pre>
              </div>
            </form>
          </TabsContent>

          <TabsContent value="history" className="space-y-3">
            {loadingHistory ? (
              <p className="text-xs text-muted-foreground py-8 text-center">
                Loading recent diagnostic logs...
              </p>
            ) : logsHistory.length === 0 ? (
              <div className="rounded-xl border border-dashed p-8 text-center text-xs text-muted-foreground">
                No issue logs submitted yet. Any diagnostic report sent from CMS appears here.
              </div>
            ) : (
              <div className="divide-y rounded-xl border bg-card">
                {logsHistory.map((log) => (
                  <div
                    key={log.id}
                    className="p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
                  >
                    <div className="min-w-0 space-y-0.5">
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-bold text-primary">
                          {log.referenceCode}
                        </span>
                        <Badge variant="outline" className="text-[10px]">
                          {log.severity}
                        </Badge>
                        <span className="font-semibold text-foreground truncate">
                          {log.title}
                        </span>
                      </div>
                      <p className="text-[11px] text-muted-foreground font-mono truncate">
                        {log.module} &middot; {log.route}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <Badge
                        variant={log.emailDispatched ? "default" : "secondary"}
                        className="text-[10px] gap-1"
                      >
                        <HugeiconsIcon
                          icon={CheckmarkCircle02Icon}
                          className="size-3"
                        />
                        <span>{log.emailDispatched ? "Emailed" : "Logged"}</span>
                      </Badge>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </CmsSheet>
    </>
  );
}
