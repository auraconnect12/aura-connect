"use client";

import * as React from "react";
import Link from "next/link";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  Database01Icon,
  RefreshIcon,
  ArrowRight01Icon,
  CheckmarkCircle02Icon,
  Image01Icon,
} from "@hugeicons/core-free-icons";
import { Button } from "@workspace/ui/components/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@workspace/ui/components/card";
import { Badge } from "@workspace/ui/components/badge";
import { toast } from "@workspace/ui/components/toast";
import { seedDatabaseAction, forceRevalidateWebAction } from "@/lib/actions";

interface OverviewPanelProps {
  dbConnected: boolean;
  storageReady: boolean;
  counts: {
    services: number;
    industries: number;
    caseStudies: number;
    blogPosts: number;
    jobs: number;
    teamMembers: number;
    testimonials: number;
    sections: number;
    applications: number;
    newApplications: number;
    leads: number;
    newLeads: number;
    media: number;
  };
  recentApplications: {
    id: string;
    referenceCode: string;
    fullName: string;
    jobTitle: string;
    hub: string;
    status: string;
  }[];
  recentLeads: {
    id: string;
    referenceCode: string;
    fullName: string;
    company: string;
    intent: string;
    status: string;
  }[];
}

export function OverviewPanel({
  dbConnected,
  storageReady,
  counts,
  recentApplications,
  recentLeads,
}: OverviewPanelProps) {
  const [seeding, setSeeding] = React.useState(false);
  const [revalidating, setRevalidating] = React.useState(false);

  async function handleSeed(overwrite = false) {
    setSeeding(true);
    try {
      const res = await seedDatabaseAction(overwrite);
      toast.add({
        type: res.ok ? "success" : "error",
        title: res.ok ? "Content Synced" : "Sync Notice",
        description: res.message,
      });
    } catch {
      toast.add({
        type: "error",
        title: "Sync Error",
        description: "Unable to sync default content.",
      });
    } finally {
      setSeeding(false);
    }
  }

  async function handleRevalidate() {
    setRevalidating(true);
    try {
      const res = await forceRevalidateWebAction();
      toast.add({
        type: res.ok ? "success" : "info",
        title: res.ok ? "Website Cache Refreshed" : "Sync Notice",
        description: res.message,
      });
    } finally {
      setRevalidating(false);
    }
  }

  const statCards = [
    { label: "Services", value: counts.services, href: "/services", sub: "Core BPO Practices" },
    { label: "Industries", value: counts.industries, href: "/industries", sub: "Vertical Blueprints" },
    { label: "Case Studies", value: counts.caseStudies, href: "/case-studies", sub: "Verified Outcomes" },
    { label: "Blog Posts", value: counts.blogPosts, href: "/blog", sub: "Published & Drafts" },
    { label: "Open Roles", value: counts.jobs, href: "/careers", sub: "Active Positions" },
    { label: "Applications", value: counts.applications, href: "/applications", sub: `${counts.newApplications} New Candidates` },
    { label: "Contact Leads", value: counts.leads, href: "/leads", sub: `${counts.newLeads} Unreviewed` },
    { label: "Media Assets", value: counts.media, href: "/media", sub: "Asset Storage Library" },
  ];

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="rounded-2xl bg-forest text-white p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="max-w-2xl">
          <span className="font-mono text-[11px] font-bold uppercase tracking-[0.18em] text-primary block mb-2">
            Aura Enterprise CMS &bull; Control Plane
          </span>
          <h1 className="text-2xl sm:text-3xl font-bold font-heading tracking-[-0.005em] text-white leading-tight">
            Operations Content &amp; Live Publishing Hub
          </h1>
          <p className="mt-2 text-xs sm:text-sm text-forest-muted leading-relaxed">
            Every update saved here automatically refreshes the live public website cache so edits appear immediately across all pages.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <Button
            type="button"
            disabled={seeding || !dbConnected}
            onClick={() => handleSeed(false)}
            className="bg-primary text-primary-foreground hover:bg-primary-hover font-semibold gap-2 text-xs sm:text-sm h-10"
          >
            <HugeiconsIcon icon={Database01Icon} className="size-4" />
            <span>{seeding ? "Syncing Content..." : "Sync Default Content"}</span>
          </Button>
          <Button
            type="button"
            variant="outline"
            disabled={revalidating}
            onClick={handleRevalidate}
            className="border-white/20 bg-white/5 text-white hover:bg-white/10 hover:text-white gap-2 text-xs sm:text-sm h-10"
          >
            <HugeiconsIcon
              icon={RefreshIcon}
              className={`size-4 ${revalidating ? "animate-spin" : ""}`}
            />
            <span>Refresh Live Site</span>
          </Button>
        </div>
      </div>

      {/* System Health Strip (White-Labeled) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card className="border-border/80">
          <CardHeader className="pb-3 flex flex-row items-center justify-between gap-4">
            <div>
              <CardTitle className="text-sm font-heading font-semibold">
                Content Repository
              </CardTitle>
              <CardDescription className="text-xs mt-0.5">
                Structured storage for site pages, catalog items, and inquiries
              </CardDescription>
            </div>
            <Badge
              variant={dbConnected ? "default" : "secondary"}
              className={
                dbConnected
                  ? "bg-primary/15 text-[#0F7E89] border-primary/30"
                  : "bg-amber-500/15 text-amber-700"
              }
            >
              {dbConnected ? "Connected" : "Preview Mode"}
            </Badge>
          </CardHeader>
          <CardContent className="text-xs text-muted-foreground flex items-center gap-2">
            <HugeiconsIcon
              icon={CheckmarkCircle02Icon}
              className={`size-4 shrink-0 ${dbConnected ? "text-primary" : "text-amber-600"}`}
            />
            <span>
              {dbConnected
                ? "Live database active and synchronized with the public website."
                : "Running in default preview mode until database connection is configured."}
            </span>
          </CardContent>
        </Card>

        <Card className="border-border/80">
          <CardHeader className="pb-3 flex flex-row items-center justify-between gap-4">
            <div>
              <CardTitle className="text-sm font-heading font-semibold">
                Media Storage &amp; Candidate Resumes
              </CardTitle>
              <CardDescription className="text-xs mt-0.5">
                Direct upload hosting for hero photography, logos &amp; candidate CVs
              </CardDescription>
            </div>
            <Badge
              variant={storageReady ? "default" : "secondary"}
              className={
                storageReady
                  ? "bg-primary/15 text-[#0F7E89] border-primary/30"
                  : "bg-muted text-muted-foreground"
              }
            >
              {storageReady ? "Ready" : "Unavailable"}
            </Badge>
          </CardHeader>
          <CardContent className="text-xs text-muted-foreground flex items-center gap-2">
            <HugeiconsIcon
              icon={Image01Icon}
              className={`size-4 shrink-0 ${storageReady ? "text-primary" : "text-muted-foreground"}`}
            />
            <span>
              {storageReady
                ? "Direct file uploads ready across Media Library, Editors, and Careers."
                : "Storage service is currently offline."}
            </span>
          </CardContent>
        </Card>
      </div>

      {/* Stat Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {statCards.map((item) => (
          <Link key={item.label} href={item.href} className="group">
            <Card className="h-full border-border/80 transition-colors hover:border-primary/50">
              <CardHeader className="pb-2 flex flex-row items-center justify-between">
                <span className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
                  {item.label}
                </span>
                <HugeiconsIcon
                  icon={ArrowRight01Icon}
                  className="size-3.5 text-muted-foreground group-hover:text-primary transition-colors"
                />
              </CardHeader>
              <CardContent>
                <div className="text-2xl sm:text-3xl font-bold font-heading tracking-[-0.005em] text-foreground">
                  {String(item.value).padStart(2, "0")}
                </div>
                <p className="text-[11px] text-muted-foreground mt-1">{item.sub}</p>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>

      {/* Recent Pipelines */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="border-border/80">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle className="text-base font-heading">
                Recent Candidate Applications
              </CardTitle>
              <CardDescription className="text-xs">
                Live submissions from Careers
              </CardDescription>
            </div>
            <Link
              href="/applications"
              className="text-xs font-semibold text-primary hover:underline"
            >
              View All
            </Link>
          </CardHeader>
          <CardContent>
            {recentApplications.length === 0 ? (
              <p className="text-xs text-muted-foreground py-6 text-center border border-dashed rounded-xl">
                No candidate applications submitted yet.
              </p>
            ) : (
              <div className="divide-y divide-border/60">
                {recentApplications.map((app) => (
                  <div
                    key={app.id}
                    className="py-3 flex items-center justify-between gap-3 text-xs"
                  >
                    <div className="min-w-0">
                      <p className="font-semibold text-foreground truncate">
                        {app.fullName}
                      </p>
                      <p className="text-muted-foreground truncate">
                        {app.jobTitle} &middot; {app.hub}
                      </p>
                    </div>
                    <Badge variant="outline" className="font-mono text-[10px] shrink-0">
                      {app.status}
                    </Badge>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="border-border/80">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle className="text-base font-heading">
                Recent Contact &amp; Scoping Leads
              </CardTitle>
              <CardDescription className="text-xs">
                Proposals &amp; consultation requests from Contact
              </CardDescription>
            </div>
            <Link
              href="/leads"
              className="text-xs font-semibold text-primary hover:underline"
            >
              View All
            </Link>
          </CardHeader>
          <CardContent>
            {recentLeads.length === 0 ? (
              <p className="text-xs text-muted-foreground py-6 text-center border border-dashed rounded-xl">
                No contact inquiries submitted yet.
              </p>
            ) : (
              <div className="divide-y divide-border/60">
                {recentLeads.map((lead) => (
                  <div
                    key={lead.id}
                    className="py-3 flex items-center justify-between gap-3 text-xs"
                  >
                    <div className="min-w-0">
                      <p className="font-semibold text-foreground truncate">
                        {lead.company} &mdash; {lead.fullName}
                      </p>
                      <p className="text-muted-foreground truncate uppercase font-mono text-[10px]">
                        {lead.intent} &middot; {lead.referenceCode}
                      </p>
                    </div>
                    <Badge variant="outline" className="font-mono text-[10px] shrink-0">
                      {lead.status}
                    </Badge>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
