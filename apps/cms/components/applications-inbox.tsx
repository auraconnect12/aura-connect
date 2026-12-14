"use client";

import * as React from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  ArrowUpRight01Icon,
  Delete02Icon,
  File01Icon,
  Mail01Icon,
  Search01Icon,
} from "@hugeicons/core-free-icons";
import { Button } from "@workspace/ui/components/button";
import { Badge } from "@workspace/ui/components/badge";
import { Card, CardContent } from "@workspace/ui/components/card";
import { Input } from "@workspace/ui/components/input";
import { Label } from "@workspace/ui/components/label";
import { Textarea } from "@workspace/ui/components/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@workspace/ui/components/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@workspace/ui/components/table";
import { toast } from "@workspace/ui/components/toast";
import { CmsSheet } from "@/components/cms-sheet";
import {
  deleteApplicationAction,
  updateApplicationNotesAction,
  updateApplicationStatusAction,
} from "@/lib/actions";

export interface ApplicationRow {
  id: string;
  referenceCode: string;
  jobSlug: string;
  jobTitle: string;
  department: string;
  hub: string;
  fullName: string;
  email: string;
  phone: string;
  currentCity: string;
  yearsExperience: string;
  shiftPreference: string;
  linkedinUrl: string;
  resumeFileName: string;
  resumeMimeType: string;
  resumeSizeBytes: number;
  resumeUrl: string;
  screeningAnswers: { question: string; answer: string }[];
  notes: string;
  status: string;
  submittedAt: Date | string;
}

const STATUSES = ["New", "Screening", "Interview", "Offer", "Rejected"];

export function ApplicationsInbox({
  initialItems,
}: {
  initialItems: ApplicationRow[];
}) {
  const [items, setItems] = React.useState(initialItems);
  const [filter, setFilter] = React.useState("All");
  const [query, setQuery] = React.useState("");
  const [selected, setSelected] = React.useState<ApplicationRow | null>(null);
  const [notesDraft, setNotesDraft] = React.useState("");
  const [savingNotes, setSavingNotes] = React.useState(false);

  const visible = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((item) => {
      if (filter !== "All" && item.status !== filter) return false;
      if (!q) return true;
      return (
        item.fullName.toLowerCase().includes(q) ||
        item.email.toLowerCase().includes(q) ||
        item.jobTitle.toLowerCase().includes(q) ||
        item.referenceCode.toLowerCase().includes(q)
      );
    });
  }, [items, filter, query]);

  function openCandidate(app: ApplicationRow) {
    setSelected(app);
    setNotesDraft(app.notes || "");
  }

  async function handleStatusChange(id: string, status: string) {
    const res = await updateApplicationStatusAction(id, status);
    toast.add({
      type: res.ok ? "success" : "error",
      title: res.ok ? "Status Updated" : "Update Notice",
      description: res.message,
    });
    if (res.ok) {
      setItems((prev) =>
        prev.map((a) => (a.id === id ? { ...a, status } : a))
      );
      if (selected?.id === id) setSelected({ ...selected, status });
    }
  }

  async function handleSaveNotes() {
    if (!selected) return;
    setSavingNotes(true);
    try {
      const res = await updateApplicationNotesAction(selected.id, notesDraft);
      toast.add({
        type: res.ok ? "success" : "error",
        title: res.ok ? "Notes Saved" : "Save Notice",
        description: res.message,
      });
      if (res.ok) {
        setItems((prev) =>
          prev.map((a) => (a.id === selected.id ? { ...a, notes: notesDraft } : a))
        );
        setSelected({ ...selected, notes: notesDraft });
      }
    } finally {
      setSavingNotes(false);
    }
  }

  async function handleDelete(id: string) {
    const res = await deleteApplicationAction(id);
    toast.add({
      type: res.ok ? "success" : "error",
      title: res.ok ? "Application Deleted" : "Delete Notice",
      description: res.message,
    });
    if (res.ok) {
      setItems((prev) => prev.filter((a) => a.id !== id));
      if (selected?.id === id) setSelected(null);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <span className="font-mono text-[11px] font-bold uppercase tracking-[0.18em] text-primary block mb-1">
            Recruitment Pipeline
          </span>
          <h1 className="text-2xl sm:text-3xl font-bold font-heading tracking-[-0.005em]">
            Candidate Applications ({String(items.length).padStart(2, "0")})
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="relative w-64">
            <HugeiconsIcon
              icon={Search01Icon}
              className="size-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2"
            />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search name, role, ref..."
              className="pl-9 h-9 text-xs bg-background"
            />
          </div>
          <div className="w-44">
            <Select value={filter} onValueChange={(v) => setFilter(v || "All")}>
              <SelectTrigger className="w-full h-9 text-xs bg-background">
                <SelectValue placeholder="Filter status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="All">All Stages</SelectItem>
                {STATUSES.map((s) => (
                  <SelectItem key={s} value={s}>
                    {s}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>

      <Card>
        <CardContent className="p-0">
          {visible.length === 0 ? (
            <p className="p-10 text-center text-xs text-muted-foreground">
              No candidate applications match the current filter.
            </p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Candidate</TableHead>
                  <TableHead className="hidden md:table-cell">Role &amp; Hub</TableHead>
                  <TableHead className="hidden sm:table-cell">Resume</TableHead>
                  <TableHead>Pipeline Stage</TableHead>
                  <TableHead className="text-right">Details</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {visible.map((app) => (
                  <TableRow key={app.id}>
                    <TableCell>
                      <div className="font-semibold text-sm">{app.fullName}</div>
                      <div className="text-xs text-muted-foreground font-mono">
                        {app.referenceCode} &middot; {app.email}
                      </div>
                    </TableCell>
                    <TableCell className="hidden md:table-cell text-xs">
                      <div className="font-medium">{app.jobTitle}</div>
                      <div className="text-muted-foreground">
                        {app.hub} &middot; {app.yearsExperience}
                      </div>
                    </TableCell>
                    <TableCell className="hidden sm:table-cell text-xs">
                      {app.resumeUrl.startsWith("http") ? (
                        <a
                          href={app.resumeUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 text-primary hover:underline font-medium"
                        >
                          <HugeiconsIcon icon={File01Icon} className="size-3.5" />
                          <span>Open CV</span>
                          <HugeiconsIcon icon={ArrowUpRight01Icon} className="size-3" />
                        </a>
                      ) : (
                        <span className="font-mono text-muted-foreground">
                          {app.resumeFileName}
                        </span>
                      )}
                    </TableCell>
                    <TableCell className="w-40">
                      <Select
                        value={app.status}
                        onValueChange={(val) => val && handleStatusChange(app.id, val)}
                      >
                        <SelectTrigger className="h-8 text-xs">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {STATUSES.map((s) => (
                            <SelectItem key={s} value={s}>
                              {s}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </TableCell>
                    <TableCell className="text-right space-x-1">
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => openCandidate(app)}
                        className="h-8 text-xs"
                      >
                        Inspect
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDelete(app.id)}
                        className="h-8 px-2 text-xs text-destructive"
                      >
                        <HugeiconsIcon icon={Delete02Icon} className="size-3.5" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      <CmsSheet
        open={Boolean(selected)}
        onOpenChange={(o) => !o && setSelected(null)}
        eyebrow="Candidate Dossier"
        title={selected ? `${selected.fullName} — ${selected.jobTitle}` : "Candidate Dossier"}
        description={selected ? `${selected.referenceCode} • ${selected.hub} Hub` : ""}
        size="lg"
        footer={
          selected ? (
            <>
              <a
                href={`mailto:${selected.email}?subject=${encodeURIComponent(`Aura Application Update (${selected.referenceCode})`)}`}
                className="inline-flex items-center gap-1.5 rounded-lg border border-border px-4 py-2 text-xs font-semibold hover:bg-muted"
              >
                <HugeiconsIcon icon={Mail01Icon} className="size-3.5" />
                <span>Email Candidate</span>
              </a>
              <Button type="button" onClick={() => setSelected(null)}>
                Close Dossier
              </Button>
            </>
          ) : null
        }
      >
        {selected && (
          <div className="space-y-6 text-xs">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 rounded-xl border p-5 bg-muted/30">
              <div>
                <span className="text-muted-foreground font-mono uppercase text-[10px] block">
                  Full Name &amp; Contact
                </span>
                <span className="font-semibold text-sm block mt-0.5">{selected.fullName}</span>
                <span className="text-muted-foreground">
                  {selected.email} &bull; {selected.phone}
                </span>
              </div>
              <div>
                <span className="text-muted-foreground font-mono uppercase text-[10px] block">
                  Location &amp; Shift
                </span>
                <span className="font-semibold text-sm block mt-0.5">
                  {selected.currentCity} &bull; {selected.shiftPreference}
                </span>
                <Badge variant="outline" className="mt-1">
                  {selected.status}
                </Badge>
              </div>
            </div>

            <div className="space-y-2">
              <span className="font-mono uppercase tracking-wider text-[10px] text-muted-foreground block">
                Move Pipeline Stage
              </span>
              <div className="flex flex-wrap gap-2">
                {STATUSES.map((s) => (
                  <Button
                    key={s}
                    type="button"
                    size="sm"
                    variant={selected.status === s ? "default" : "outline"}
                    onClick={() => handleStatusChange(selected.id, s)}
                    className="h-8 text-xs"
                  >
                    {s}
                  </Button>
                ))}
              </div>
            </div>

            {selected.screeningAnswers.length > 0 && (
              <div className="space-y-2.5">
                <h4 className="font-heading text-sm font-semibold">Screening Responses</h4>
                {selected.screeningAnswers.map((qa, i) => (
                  <div key={i} className="rounded-lg border p-3.5 bg-muted/15">
                    <p className="font-medium text-muted-foreground">{qa.question}</p>
                    <p className="mt-1 text-foreground text-sm">{qa.answer || "—"}</p>
                  </div>
                ))}
              </div>
            )}

            <div className="space-y-2">
              <Label className="text-xs font-semibold">Reviewer Notes / Cover Note</Label>
              <Textarea
                rows={4}
                value={notesDraft}
                onChange={(e) => setNotesDraft(e.target.value)}
                placeholder="Record interview impressions or screening notes..."
              />
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={savingNotes}
                onClick={handleSaveNotes}
                className="text-xs"
              >
                {savingNotes ? "Saving Notes..." : "Save Reviewer Notes"}
              </Button>
            </div>

            <div className="flex items-center justify-between pt-4 border-t">
              <span className="font-mono text-muted-foreground">
                {selected.resumeFileName} ({Math.round(selected.resumeSizeBytes / 1024)} KB)
              </span>
              {selected.resumeUrl.startsWith("http") && (
                <a
                  href={selected.resumeUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground"
                >
                  <span>Download Resume PDF/DOC</span>
                  <HugeiconsIcon icon={ArrowUpRight01Icon} className="size-3.5" />
                </a>
              )}
            </div>
          </div>
        )}
      </CmsSheet>
    </div>
  );
}
