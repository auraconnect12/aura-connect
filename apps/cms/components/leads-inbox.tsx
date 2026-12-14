"use client";

import * as React from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { Delete02Icon, Mail01Icon, Search01Icon } from "@hugeicons/core-free-icons";
import { Button } from "@workspace/ui/components/button";
import { Badge } from "@workspace/ui/components/badge";
import { Card, CardContent } from "@workspace/ui/components/card";
import { Input } from "@workspace/ui/components/input";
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
import { deleteLeadAction, updateLeadStatusAction } from "@/lib/actions";

export interface ContactLeadRow {
  id: string;
  referenceCode: string;
  intent: string;
  fullName: string;
  workEmail: string;
  company: string;
  roleTitle: string;
  serviceInterest: string;
  engagementModel: string;
  estimatedSeats: string;
  coverageWindow: string;
  timeline: string;
  message: string;
  sourcePage: string;
  status: string;
  submittedAt: Date | string;
}

const LEAD_STATUSES = ["New", "In Review", "Scheduled", "Archived"];

export function LeadsInbox({ initialItems }: { initialItems: ContactLeadRow[] }) {
  const [items, setItems] = React.useState(initialItems);
  const [selected, setSelected] = React.useState<ContactLeadRow | null>(null);
  const [query, setQuery] = React.useState("");
  const [statusFilter, setStatusFilter] = React.useState("All");

  const visible = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((l) => {
      if (statusFilter !== "All" && l.status !== statusFilter) return false;
      if (!q) return true;
      return (
        l.fullName.toLowerCase().includes(q) ||
        l.company.toLowerCase().includes(q) ||
        l.workEmail.toLowerCase().includes(q) ||
        l.referenceCode.toLowerCase().includes(q)
      );
    });
  }, [items, query, statusFilter]);

  async function handleStatusChange(id: string, status: string) {
    const res = await updateLeadStatusAction(id, status);
    toast.add({
      type: res.ok ? "success" : "error",
      title: res.ok ? "Lead Updated" : "Update Notice",
      description: res.message,
    });
    if (res.ok) {
      setItems((prev) => prev.map((l) => (l.id === id ? { ...l, status } : l)));
      if (selected?.id === id) setSelected({ ...selected, status });
    }
  }

  async function handleDelete(id: string) {
    const res = await deleteLeadAction(id);
    toast.add({
      type: res.ok ? "success" : "error",
      title: res.ok ? "Lead Removed" : "Delete Notice",
      description: res.message,
    });
    if (res.ok) {
      setItems((prev) => prev.filter((l) => l.id !== id));
      if (selected?.id === id) setSelected(null);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <span className="font-mono text-[11px] font-bold uppercase tracking-[0.18em] text-primary block mb-1">
            Enterprise Scoping &amp; Inquiries
          </span>
          <h1 className="text-2xl sm:text-3xl font-bold font-heading tracking-[-0.005em]">
            Contact &amp; Proposal Leads ({String(items.length).padStart(2, "0")})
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
              placeholder="Search company, email, ref..."
              className="pl-9 h-9 text-xs bg-background"
            />
          </div>
          <div className="w-40">
            <Select
              value={statusFilter}
              onValueChange={(v) => setStatusFilter(v || "All")}
            >
              <SelectTrigger className="h-9 text-xs bg-background">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="All">All Statuses</SelectItem>
                {LEAD_STATUSES.map((s) => (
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
              No matching inquiries found. Submissions from /contact appear here live.
            </p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Company &amp; Contact</TableHead>
                  <TableHead className="hidden md:table-cell">Intent &amp; Ref</TableHead>
                  <TableHead className="hidden sm:table-cell">Practice / Seats</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {visible.map((lead) => (
                  <TableRow key={lead.id}>
                    <TableCell>
                      <div className="font-semibold text-sm">
                        {lead.company} &mdash; {lead.fullName}
                      </div>
                      <div className="text-xs font-mono text-muted-foreground">
                        {lead.workEmail}
                      </div>
                    </TableCell>
                    <TableCell className="hidden md:table-cell">
                      <div className="flex flex-col gap-1 items-start">
                        <Badge variant="outline" className="uppercase font-mono text-[10px]">
                          {lead.intent}
                        </Badge>
                        <span className="font-mono text-[11px] text-muted-foreground">
                          {lead.referenceCode}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell className="hidden sm:table-cell text-xs">
                      <div>{lead.serviceInterest || "General Scoping"}</div>
                      <div className="text-muted-foreground font-mono text-[11px]">
                        {lead.estimatedSeats || "TBD"} &middot; {lead.coverageWindow || "24/7"}
                      </div>
                    </TableCell>
                    <TableCell className="w-40">
                      <Select
                        value={lead.status}
                        onValueChange={(val) => val && handleStatusChange(lead.id, val)}
                      >
                        <SelectTrigger className="h-8 text-xs">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {LEAD_STATUSES.map((s) => (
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
                        onClick={() => setSelected(lead)}
                        className="h-8 text-xs"
                      >
                        Inspect
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDelete(lead.id)}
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
        eyebrow="Contact & Proposal Lead"
        title={selected ? `${selected.company} — ${selected.fullName}` : "Lead Brief"}
        description={selected ? `${selected.referenceCode} • Source ${selected.sourcePage}` : ""}
        size="lg"
        footer={
          selected ? (
            <>
              <a
                href={`mailto:${selected.workEmail}?subject=${encodeURIComponent(`Re: Aura Operations Brief (${selected.referenceCode})`)}`}
                className="inline-flex items-center gap-1.5 rounded-lg border border-border px-4 py-2 text-xs font-semibold hover:bg-muted"
              >
                <HugeiconsIcon icon={Mail01Icon} className="size-3.5" />
                <span>Reply by Email</span>
              </a>
              <Button type="button" onClick={() => setSelected(null)}>
                Done
              </Button>
            </>
          ) : null
        }
      >
        {selected && (
          <div className="space-y-5 text-xs">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 rounded-xl border p-5 bg-muted/30">
              <div>
                <span className="text-muted-foreground font-mono uppercase text-[10px] block">
                  Contact Person
                </span>
                <span className="font-semibold text-sm block mt-0.5">{selected.fullName}</span>
                <span className="text-muted-foreground">{selected.workEmail}</span>
              </div>
              <div>
                <span className="text-muted-foreground font-mono uppercase text-[10px] block">
                  Organization &amp; Topic
                </span>
                <span className="font-semibold text-sm block mt-0.5">{selected.company}</span>
                <span className="text-muted-foreground">{selected.roleTitle || selected.intent}</span>
              </div>
              <div>
                <span className="text-muted-foreground font-mono uppercase text-[10px] block">
                  Service Interest
                </span>
                <span className="font-medium text-sm block mt-0.5">
                  {selected.serviceInterest || "General Inquiry"}
                </span>
                <span className="text-muted-foreground">{selected.engagementModel || "Standard"}</span>
              </div>
              <div>
                <span className="text-muted-foreground font-mono uppercase text-[10px] block">
                  Seats &amp; Coverage
                </span>
                <span className="font-medium text-sm block mt-0.5">
                  {selected.estimatedSeats || "Not specified"}
                </span>
                <span className="text-muted-foreground">{selected.coverageWindow || "24/7"}</span>
              </div>
            </div>

            <div className="space-y-2">
              <span className="font-mono uppercase tracking-wider text-[10px] text-muted-foreground block">
                Pipeline Status
              </span>
              <div className="flex flex-wrap gap-2">
                {LEAD_STATUSES.map((s) => (
                  <Button
                    key={s}
                    type="button"
                    size="sm"
                    variant={selected.status === s ? "default" : "outline"}
                    onClick={() => handleStatusChange(selected.id, s)}
                    className="text-xs h-8"
                  >
                    {s}
                  </Button>
                ))}
              </div>
            </div>

            <div className="rounded-xl border p-5 space-y-2">
              <p className="font-mono uppercase tracking-wider text-[10px] text-muted-foreground">
                Operational Brief / Inquiry Notes
              </p>
              <p className="text-sm leading-relaxed whitespace-pre-wrap text-foreground">
                {selected.message || "No extra message supplied."}
              </p>
            </div>
          </div>
        )}
      </CmsSheet>
    </div>
  );
}
