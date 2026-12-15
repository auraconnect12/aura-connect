"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  Home01Icon,
  Layers01Icon,
  Building03Icon,
  BookOpen02Icon,
  File01Icon,
  UserGroupIcon,
  Briefcase01Icon,
  InboxIcon,
  Mail01Icon,
  Image01Icon,
  RefreshIcon,
  ArrowUpRight01Icon,
  Logout01Icon,
  QuoteUpIcon,
  Settings01Icon,
} from "@hugeicons/core-free-icons";
import {
  SidebarProvider,
  Sidebar,
  SidebarHeader,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarGroupContent,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarMenuBadge,
  SidebarInset,
  SidebarTrigger,
  SidebarRail,
  SidebarSeparator,
} from "@workspace/ui/components/sidebar";
import { Button } from "@workspace/ui/components/button";
import { toast } from "@workspace/ui/components/toast";
import { forceRevalidateWebAction } from "@/lib/actions";

export interface CmsShellProps {
  children: React.ReactNode;
  adminEmail: string;
  adminName: string;
  dbConnected: boolean;
  newApplicationsCount?: number;
  newLeadsCount?: number;
  webAppUrl: string;
}

export function CmsShell({
  children,
  adminEmail,
  adminName,
  dbConnected,
  newApplicationsCount = 0,
  newLeadsCount = 0,
  webAppUrl,
}: CmsShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [syncing, setSyncing] = React.useState(false);

  const navGroups = [
    {
      label: "Workspace",
      items: [
        { title: "Overview", href: "/", icon: Home01Icon },
        { title: "Page Sections", href: "/sections", icon: Settings01Icon },
        { title: "Forms & Email", href: "/forms", icon: Mail01Icon },
        { title: "Site Settings", href: "/settings", icon: Settings01Icon },
        { title: "Media Library", href: "/media", icon: Image01Icon },
      ],
    },
    {
      label: "BPO Catalog",
      items: [
        { title: "Services (08)", href: "/services", icon: Layers01Icon },
        { title: "Industries (06)", href: "/industries", icon: Building03Icon },
        { title: "Case Studies", href: "/case-studies", icon: File01Icon },
        { title: "Blog & Insights", href: "/blog", icon: BookOpen02Icon },
      ],
    },
    {
      label: "People & Social Proof",
      items: [
        { title: "Leadership Team", href: "/team", icon: UserGroupIcon },
        { title: "Testimonials", href: "/testimonials", icon: QuoteUpIcon },
      ],
    },
    {
      label: "Talent & Pipelines",
      items: [
        { title: "Careers Board", href: "/careers", icon: Briefcase01Icon },
        {
          title: "Applications",
          href: "/applications",
          icon: InboxIcon,
          badge: newApplicationsCount > 0 ? newApplicationsCount : undefined,
        },
        {
          title: "Contact Leads",
          href: "/leads",
          icon: Mail01Icon,
          badge: newLeadsCount > 0 ? newLeadsCount : undefined,
        },
      ],
    },
  ];

  async function handleRevalidateAll() {
    setSyncing(true);
    try {
      const res = await forceRevalidateWebAction();
      toast.add({
        type: res.ok ? "success" : "info",
        title: res.ok ? "Site Cache Revalidated" : "Sync Notice",
        description: res.message,
      });
    } catch {
      toast.add({
        type: "error",
        title: "Sync Error",
        description: "Could not reach revalidation handler.",
      });
    } finally {
      setSyncing(false);
    }
  }

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  return (
    <SidebarProvider>
      <Sidebar collapsible="icon" className="border-r border-white/10">
        <SidebarHeader className="px-4 py-4 border-b border-white/10">
          <Link href="/" className="flex items-center gap-2.5 overflow-hidden">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/logo/logo-icon.svg"
              alt="Aura"
              className="hidden group-data-[collapsible=icon]:block size-7 object-contain shrink-0"
            />
            <div className="flex flex-col min-w-0 group-data-[collapsible=icon]:hidden">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/logo/logo-light.svg"
                alt="Aura Connect"
                className="h-8 w-auto max-w-[155px] object-contain"
              />
              <span className="font-mono text-[10px] uppercase tracking-widest text-primary mt-1.5">
                CMS Operations Studio
              </span>
            </div>
          </Link>
        </SidebarHeader>

        <SidebarContent className="py-2">
          {navGroups.map((group) => (
            <SidebarGroup key={group.label}>
              <SidebarGroupLabel className="text-[10px] font-mono uppercase tracking-[0.18em] text-forest-muted/80">
                {group.label}
              </SidebarGroupLabel>
              <SidebarGroupContent>
                <SidebarMenu>
                  {group.items.map((item) => {
                    const active =
                      item.href === "/"
                        ? pathname === "/"
                        : pathname.startsWith(item.href);
                    return (
                      <SidebarMenuItem key={item.href}>
                        <SidebarMenuButton
                          render={<Link href={item.href} />}
                          isActive={active}
                          tooltip={item.title}
                          className={
                            active
                              ? "bg-primary text-white hover:bg-primary-hover hover:text-white data-active:bg-primary data-active:text-white font-semibold"
                              : "text-forest-muted hover:bg-forest-surface hover:text-white"
                          }
                        >
                          <HugeiconsIcon
                            icon={item.icon}
                            strokeWidth={1.9}
                            className="size-4 shrink-0"
                          />
                          <span>{item.title}</span>
                        </SidebarMenuButton>
                        {item.badge !== undefined && (
                          <SidebarMenuBadge className="bg-primary text-white font-mono text-[10px]">
                            {item.badge}
                          </SidebarMenuBadge>
                        )}
                      </SidebarMenuItem>
                    );
                  })}
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          ))}
        </SidebarContent>

        <SidebarSeparator className="bg-white/10" />

        <SidebarFooter className="p-3">
          <div className="rounded-xl bg-forest-surface/80 p-3 text-xs group-data-[collapsible=icon]:hidden">
            <div className="flex items-center justify-between gap-2 mb-1">
              <span className="font-semibold text-white truncate">{adminName}</span>
              <span
                className={`size-2 rounded-full shrink-0 ${
                  dbConnected ? "bg-emerald-400" : "bg-amber-400"
                }`}
                title={dbConnected ? "Database Connected" : "Local Preview Mode"}
              />
            </div>
            <p className="font-mono text-[10px] text-forest-muted truncate">
              {adminEmail}
            </p>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={handleLogout}
              className="mt-2.5 w-full justify-start gap-2 h-8 px-2 text-xs text-forest-muted hover:text-white hover:bg-white/10"
            >
              <HugeiconsIcon icon={Logout01Icon} className="size-3.5" />
              <span>Sign Out</span>
            </Button>
          </div>
        </SidebarFooter>
        <SidebarRail />
      </Sidebar>

      <SidebarInset className="bg-muted/25 min-h-screen flex flex-col">
        {/* Top Utility Bar */}
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between gap-4 border-b border-border/70 bg-background/95 backdrop-blur-md px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <SidebarTrigger className="cursor-pointer" />
            <div className="hidden sm:flex items-center gap-2 text-xs">
              <span
                className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 font-mono text-[11px] font-medium ${
                  dbConnected
                    ? "bg-primary/10 text-[#0F7E89]"
                    : "bg-amber-500/10 text-amber-700"
                }`}
              >
                <span
                  className={`size-1.5 rounded-full ${
                    dbConnected ? "bg-primary" : "bg-amber-500"
                  }`}
                />
                {dbConnected ? "Database Connected" : "Local Preview Mode"}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleRevalidateAll}
              disabled={syncing}
              className="gap-1.5 text-xs h-8.5"
            >
              <HugeiconsIcon
                icon={RefreshIcon}
                className={`size-3.5 ${syncing ? "animate-spin" : ""}`}
              />
              <span>{syncing ? "Syncing..." : "Revalidate Site"}</span>
            </Button>

            <a
              href={webAppUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex h-8.5 items-center gap-1.5 rounded-lg bg-primary px-3 text-xs font-semibold text-primary-foreground hover:bg-primary-hover transition-colors"
            >
              <span>Live Site</span>
              <HugeiconsIcon icon={ArrowUpRight01Icon} className="size-3.5" />
            </a>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1440px] w-full mx-auto">
          {children}
        </main>
      </SidebarInset>
    </SidebarProvider>
  );
}
