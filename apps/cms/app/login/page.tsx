"use client";

import * as React from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  LockKeyIcon,
  Mail01Icon,
  ArrowRight01Icon,
  ShieldCheckIcon,
} from "@hugeicons/core-free-icons";
import { Button } from "@workspace/ui/components/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@workspace/ui/components/card";
import { Input } from "@workspace/ui/components/input";
import { Label } from "@workspace/ui/components/label";

function LoginFormInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextPath = searchParams.get("next") || "/";

  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [error, setError] = React.useState("");
  const [loading, setLoading] = React.useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(data.error || "Sign-in failed.");
        setLoading(false);
        return;
      }
      router.push(nextPath.startsWith("/") ? nextPath : "/");
      router.refresh();
    } catch {
      setError("Network error while signing in.");
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen w-full grid grid-cols-1 lg:grid-cols-12 bg-background">
      {/* Left Brand Architectural Panel */}
      <div className="hidden lg:flex lg:col-span-6 bg-forest text-white p-12 xl:p-16 flex-col justify-between">
        <div>
          <div className="flex items-center gap-3.5">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/logo/logo-light.svg"
              alt="Aura Connect"
              className="h-9 w-auto max-w-[165px] object-contain"
            />
            <span className="rounded-md bg-primary/15 border border-primary/30 px-2.5 py-0.5 font-mono text-[11px] font-semibold uppercase tracking-widest text-primary">
              CMS Portal
            </span>
          </div>
          <h1 className="mt-16 text-3xl xl:text-[2.45rem] font-bold font-heading tracking-[-0.005em] leading-[1.2] text-white max-w-md">
            Central command for Aura content &amp; operations.
          </h1>
          <p className="mt-4 text-sm sm:text-base text-forest-muted leading-relaxed max-w-md">
            Publish services, case studies, insights, and open roles directly with real-time public site publishing and unified asset storage.
          </p>
        </div>

        <div className="border-t border-white/10 pt-6 grid grid-cols-2 gap-6 max-w-md">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-wider text-primary">
              Instant Sync
            </p>
            <p className="mt-1 text-xs text-forest-muted leading-relaxed">
              Every update saved here immediately refreshes live website pages.
            </p>
          </div>
          <div>
            <p className="font-mono text-[11px] uppercase tracking-wider text-primary">
              Unified Control
            </p>
            <p className="mt-1 text-xs text-forest-muted leading-relaxed">
              Manage copy, visibility toggles, forms, media assets, and inquiries in one workspace.
            </p>
          </div>
        </div>
      </div>

      {/* Right Sign-In Form */}
      <div className="lg:col-span-6 flex items-center justify-center p-6 sm:p-10">
        <Card className="w-full max-w-md border-border/80 shadow-sm">
          <CardHeader className="space-y-2 pb-4">
            <div className="flex items-center gap-2.5 lg:hidden mb-2">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/logo/logo-primary.svg"
                alt="Aura Connect"
                className="h-8 w-auto max-w-[150px] object-contain"
              />
              <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-primary">
                CMS Admin
              </span>
            </div>
            <CardTitle className="text-xl sm:text-2xl font-bold font-heading tracking-[-0.005em]">
              Administrator Sign In
            </CardTitle>
            <CardDescription className="text-xs sm:text-sm">
              Sign in using the static administrator credentials configured in your environment file.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="admin-email">Administrator Email</Label>
                <div className="relative">
                  <HugeiconsIcon
                    icon={Mail01Icon}
                    className="size-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                  />
                  <Input
                    id="admin-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="admin@auraops.io"
                    className="pl-9 h-10"
                    autoComplete="email"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="admin-password">Password</Label>
                <div className="relative">
                  <HugeiconsIcon
                    icon={LockKeyIcon}
                    className="size-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                  />
                  <Input
                    id="admin-password"
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••••••"
                    className="pl-9 h-10"
                    autoComplete="current-password"
                  />
                </div>
              </div>

              {error && (
                <div
                  role="alert"
                  className="rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-xs font-medium text-destructive"
                >
                  {error}
                </div>
              )}

              <Button
                type="submit"
                disabled={loading}
                className="w-full h-10 bg-primary text-primary-foreground hover:bg-primary-hover font-semibold gap-2"
              >
                <span>{loading ? "Authenticating..." : "Enter CMS Portal"}</span>
                <HugeiconsIcon icon={ArrowRight01Icon} className="size-4" />
              </Button>

              <div className="pt-2 flex items-center gap-2 text-[11px] text-muted-foreground">
                <HugeiconsIcon icon={ShieldCheckIcon} className="size-3.5 text-primary shrink-0" />
                <span>Protected by HMAC-signed HTTP-only session cookies.</span>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

export default function CmsLoginPage() {
  return (
    <React.Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-background text-sm text-muted-foreground">
          Loading sign-in...
        </div>
      }
    >
      <LoginFormInner />
    </React.Suspense>
  );
}
