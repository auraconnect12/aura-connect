"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTheme } from "next-themes";
import { HugeiconsIcon } from "@hugeicons/react";
import {
	Menu01Icon,
	Call02Icon,
	Mail01Icon,
	Location01Icon,
	Clock01Icon,
	Linkedin01Icon,
	NewTwitterIcon,
	InstagramIcon,
	GithubIcon,
	ArrowRight01Icon,
	ArrowDown01Icon,
	Sun01Icon,
	Moon02Icon,
} from "@hugeicons/core-free-icons";
import {
	Sheet,
	SheetTrigger,
	SheetContent,
	SheetHeader,
	SheetTitle,
	SheetDescription,
} from "@workspace/ui/components/sheet";
import { cn } from "@workspace/ui/lib/utils";
import type { SiteGlobalPayload, SiteSettingsPayload } from "@workspace/db";
import { SITE_FEATURES } from "@/lib/site-config";
import { BrandLogo } from "./brand-logo";
import { SocialPlatformIcon } from "./social-icon";
import {
	HEADER_SERVICES_ITEMS,
	HEADER_ENGAGEMENT_MODELS,
	HEADER_INDUSTRIES_ITEMS,
	HEADER_SOLUTIONS_EXTRA,
	HEADER_ABOUT_ITEMS,
	MOBILE_DIRECT_LINKS,
	type MegaMenuLink,
} from "./navigation-data";

type DropdownKey = "services" | "solutions" | "about" | null;

function MegaMenuRow({
	item,
	onSelect,
}: {
	item: MegaMenuLink;
	onSelect: () => void;
}) {
	return (
		<Link
			href={item.href}
			onClick={onSelect}
			className="group/item flex items-start gap-3.5 rounded-lg p-2.5 transition-colors hover:bg-muted/80"
		>
			<div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-muted text-foreground transition-colors group-hover/item:bg-primary group-hover/item:text-primary-foreground">
				<HugeiconsIcon icon={item.icon} strokeWidth={1.85} className="size-5" />
			</div>
			<div className="min-w-0 flex-1">
				<div className="flex items-center gap-2">
					{item.number && (
						<span className="font-mono text-[11px] font-bold text-forest-surface dark:text-primary">
							{item.number}
						</span>
					)}
					<span className="text-xs sm:text-[13px] font-medium font-heading tracking-[0.01em] text-foreground leading-tight">
						{item.title}
					</span>
				</div>
				<p className="mt-0.5 text-xs text-muted-foreground leading-snug line-clamp-1">
					{item.description}
				</p>
			</div>
		</Link>
	);
}

function MobileNavGroup({
	label,
	items,
	isOpen,
	onToggle,
	onCloseDrawer,
}: {
	label: string;
	items: MegaMenuLink[];
	isOpen: boolean;
	onToggle: () => void;
	onCloseDrawer: () => void;
}) {
	return (
		<div className="border-b border-border/50">
			<button
				type="button"
				onClick={onToggle}
				aria-expanded={isOpen}
				className="flex w-full items-center justify-between py-3 text-left text-sm font-semibold font-heading text-foreground cursor-pointer"
			>
				<span>{label}</span>
				<HugeiconsIcon
					icon={ArrowDown01Icon}
					strokeWidth={2}
					className={cn(
						"size-4 text-muted-foreground transition-transform duration-200",
						isOpen && "rotate-180 text-foreground"
					)}
				/>
			</button>
			{isOpen && (
				<div className="pb-3 space-y-1">
					{items.map((item) => (
						<Link
							key={item.title}
							href={item.href}
							onClick={onCloseDrawer}
							className="flex items-center gap-3 rounded-lg px-2 py-2 text-sm text-foreground/90 hover:bg-muted transition-colors"
						>
							<div className="flex size-8 shrink-0 items-center justify-center rounded-md bg-muted text-foreground">
								<HugeiconsIcon icon={item.icon} strokeWidth={1.85} className="size-4" />
							</div>
							<div className="min-w-0 flex-1">
								<span className="block text-xs font-semibold text-foreground leading-tight">
									{item.title}
								</span>
								<span className="block text-[11px] text-muted-foreground truncate">
									{item.description}
								</span>
							</div>
						</Link>
					))}
				</div>
			)}
		</div>
	);
}

export function MarketingHeader({
	global,
	settings,
}: {
	global?: SiteGlobalPayload;
	settings?: SiteSettingsPayload;
}) {
	const pages = settings?.visibility?.pages;
	const showServices = pages?.services !== false;
	const showIndustries = pages?.industries !== false;
	const showCaseStudies = pages?.caseStudies !== false;
	const showSecurity = pages?.security !== false;
	const showAbout = pages?.about !== false;
	const showCareers = pages?.careers !== false;
	const showBlog = pages?.blog !== false;
	const showContact = pages?.contact !== false;
	const showPlay = pages?.play !== false;
	const showCapacityPlanner = pages?.capacityPlanner !== false;
	const showStatus = pages?.status !== false;
	const showEstimator = settings?.visibility?.servicesSections?.estimator !== false;

	const visibleSolutionsExtra = React.useMemo(
		() =>
			HEADER_SOLUTIONS_EXTRA.filter((item) => {
				if (item.href.startsWith("/case-studies") && !showCaseStudies) return false;
				if (item.href.startsWith("/security") && !showSecurity) return false;
				if (item.href.startsWith("/capacity-planner") && !showCapacityPlanner) return false;
				if (item.href.startsWith("/status") && !showStatus) return false;
				if (item.href.includes("#roi-estimator") && !showEstimator) return false;
				return true;
			}),
		[showCaseStudies, showSecurity, showCapacityPlanner, showStatus, showEstimator]
	);

	const visibleAboutItems = React.useMemo(
		() =>
			HEADER_ABOUT_ITEMS.filter((item) => {
				if (item.href === "/about" && !showAbout) return false;
				if (item.href.startsWith("/careers") && !showCareers) return false;
				return true;
			}),
		[showAbout, showCareers]
	);

	const visibleMobileLinks = React.useMemo(
		() =>
			MOBILE_DIRECT_LINKS.filter((item) => {
				if (item.href.startsWith("/blog") && !showBlog) return false;
				if (item.href.startsWith("/contact") && !showContact) return false;
				if (item.href.startsWith("/careers") && !showCareers) return false;
				return true;
			}),
		[showBlog, showContact, showCareers]
	);

	const contactRows = settings?.contacts
		? settings.contacts
		: [
				{ id: "c2", kind: "email" as const, label: "Contact Email", value: global?.contactEmail || "contact@auraconnectbpo.com" },
				{ id: "c3", kind: "address" as const, label: "Office Address", value: "First Floor, Plaza No. 80, Block Y, Phase 3, DHA Lahore Cantt" },
				{ id: "c4", kind: "hours" as const, label: "Response Window", value: "Within 1 business day (24/7 client coverage)" },
		  ];

	const socialRows = settings ? settings.socials || [] : [];

	const logoCentered = settings?.branding?.headerLogoAlign === "center";
	const pathname = usePathname();
	const { resolvedTheme, setTheme } = useTheme();
	const [mounted, setMounted] = React.useState(false);
	const [drawerOpen, setDrawerOpen] = React.useState(false);
	const [openMenu, setOpenMenu] = React.useState<DropdownKey>(null);
	const [mobileGroup, setMobileGroup] = React.useState<DropdownKey>("services");

	const navRef = React.useRef<HTMLDivElement>(null);
	const closeTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);

	React.useEffect(() => {
		setMounted(true);
	}, []);

	// Close open dropdown on outside click or Escape key
	React.useEffect(() => {
		const handleOutsideClick = (e: MouseEvent) => {
			if (navRef.current && !navRef.current.contains(e.target as Node)) {
				setOpenMenu(null);
			}
		};
		const handleKeyDown = (e: KeyboardEvent) => {
			if (e.key === "Escape") setOpenMenu(null);
		};
		document.addEventListener("mousedown", handleOutsideClick);
		document.addEventListener("keydown", handleKeyDown);
		return () => {
			document.removeEventListener("mousedown", handleOutsideClick);
			document.removeEventListener("keydown", handleKeyDown);
		};
	}, []);

	const clearCloseTimer = () => {
		if (closeTimerRef.current) {
			clearTimeout(closeTimerRef.current);
			closeTimerRef.current = null;
		}
	};

	const openWithIntent = (key: Exclude<DropdownKey, null>) => {
		clearCloseTimer();
		setOpenMenu(key);
	};

	const closeWithIntent = () => {
		clearCloseTimer();
		closeTimerRef.current = setTimeout(() => {
			setOpenMenu(null);
		}, 130);
	};

	const closeAll = () => {
		clearCloseTimer();
		setOpenMenu(null);
	};

	const isDark = SITE_FEATURES.enableDarkMode && mounted && resolvedTheme === "dark";

	const isSolutionsActive =
		pathname.startsWith("/industries") ||
		pathname.startsWith("/case-studies") ||
		pathname.startsWith("/security") ||
		pathname.startsWith("/capacity-planner") ||
		pathname.startsWith("/status");

	const isAboutActive =
		pathname.startsWith("/about") || pathname.startsWith("/careers");

	return (
		<header
			ref={navRef}
			className="sticky top-0 z-50 w-full bg-background/95 backdrop-blur-md border-b border-border/50 transition-colors duration-200"
		>
			<div className="relative mx-auto flex h-18 sm:h-20 w-full max-w-7xl xl:max-w-[1480px] items-center justify-between px-4 sm:px-6 lg:px-8">
				{/* ── Left / Centered Brand Logo ── */}
				<Link
					href="/"
					onClick={closeAll}
					className={cn(
						"flex items-center select-none group shrink-0",
						logoCentered && "lg:order-2 lg:mx-auto"
					)}
				>
					<BrandLogo
						logoUrl={
							isDark
								? settings?.branding?.logoDarkUrl || "/logo/logo-light.svg"
								: settings?.branding?.logoLightUrl || "/logo/logo-primary.svg"
						}
						alt={settings?.branding?.logoAlt || "Aura"}
						brandName={global?.brandName || "aura"}
						heightPx={settings?.branding?.headerLogoHeightPx || 40}
						textClassName="text-foreground transition-opacity group-hover:opacity-80"
					/>
				</Link>

				{/* ── Center: Desktop Enterprise BPO Navigation & Mega-Menus ── */}
				<nav
					aria-label="Primary Navigation"
					className={cn(
						"hidden lg:flex items-center gap-1",
						logoCentered && "lg:order-1"
					)}
				>
					{/* 1. Home */}
					<Link
						href="/"
						onMouseEnter={closeAll}
						onClick={closeAll}
						className={cn(
							"relative px-3.5 py-2 text-sm font-medium rounded-lg transition-colors",
							pathname === "/"
								? "text-foreground font-semibold"
								: "text-muted-foreground hover:text-foreground hover:bg-muted/60"
						)}
					>
						Home
					</Link>

					{/* 2. Services Mega-Dropdown */}
					{showServices && (
						<div
							onMouseEnter={() => openWithIntent("services")}
							onMouseLeave={closeWithIntent}
						>
							<button
								type="button"
								aria-expanded={openMenu === "services"}
								onClick={() =>
									setOpenMenu((prev) => (prev === "services" ? null : "services"))
								}
								className={cn(
									"inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-medium rounded-lg transition-colors cursor-pointer",
									pathname.startsWith("/services") || openMenu === "services"
										? "text-foreground font-semibold bg-muted/60"
										: "text-muted-foreground hover:text-foreground hover:bg-muted/60"
								)}
							>
								<span>Services</span>
								<HugeiconsIcon
									icon={ArrowDown01Icon}
									strokeWidth={2}
									className={cn(
										"size-3.5 transition-transform duration-200",
										openMenu === "services" && "rotate-180"
									)}
								/>
							</button>
						</div>
					)}

					{/* 3. Solutions & Industries Mega-Dropdown */}
					{(showIndustries || visibleSolutionsExtra.length > 0) && (
						<div
							onMouseEnter={() => openWithIntent("solutions")}
							onMouseLeave={closeWithIntent}
						>
							<button
								type="button"
								aria-expanded={openMenu === "solutions"}
								onClick={() =>
									setOpenMenu((prev) => (prev === "solutions" ? null : "solutions"))
								}
								className={cn(
									"inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-medium rounded-lg transition-colors cursor-pointer",
									isSolutionsActive || openMenu === "solutions"
										? "text-foreground font-semibold bg-muted/60"
										: "text-muted-foreground hover:text-foreground hover:bg-muted/60"
								)}
							>
								<span>Solutions</span>
								<HugeiconsIcon
									icon={ArrowDown01Icon}
									strokeWidth={2}
									className={cn(
										"size-3.5 transition-transform duration-200",
										openMenu === "solutions" && "rotate-180"
									)}
								/>
							</button>
						</div>
					)}

					{/* 4. About Dropdown */}
					{visibleAboutItems.length > 0 && (
						<div
							onMouseEnter={() => openWithIntent("about")}
							onMouseLeave={closeWithIntent}
						>
							<button
								type="button"
								aria-expanded={openMenu === "about"}
								onClick={() =>
									setOpenMenu((prev) => (prev === "about" ? null : "about"))
								}
								className={cn(
									"inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-medium rounded-lg transition-colors cursor-pointer",
									isAboutActive || openMenu === "about"
										? "text-foreground font-semibold bg-muted/60"
										: "text-muted-foreground hover:text-foreground hover:bg-muted/60"
								)}
							>
								<span>About</span>
								<HugeiconsIcon
									icon={ArrowDown01Icon}
									strokeWidth={2}
									className={cn(
										"size-3.5 transition-transform duration-200",
										openMenu === "about" && "rotate-180"
									)}
								/>
							</button>
						</div>
					)}

					{/* 5. Blog */}
					{showBlog && (
						<Link
							href="/blog"
							onMouseEnter={closeAll}
							onClick={closeAll}
							className={cn(
								"px-3.5 py-2 text-sm font-medium rounded-lg transition-colors",
								pathname.startsWith("/blog")
									? "text-foreground font-semibold"
									: "text-muted-foreground hover:text-foreground hover:bg-muted/60"
							)}
						>
							Blog
						</Link>
					)}

					{/* 6. Contact */}
					{showContact && (
						<Link
							href="/contact"
							onMouseEnter={closeAll}
							onClick={closeAll}
							className={cn(
								"px-3.5 py-2 text-sm font-medium rounded-lg transition-colors",
								pathname.startsWith("/contact")
									? "text-foreground font-semibold"
									: "text-muted-foreground hover:text-foreground hover:bg-muted/60"
							)}
						>
							Contact
						</Link>
					)}
				</nav>

				{/* ── Right: Theme Toggle (when enabled), Primary Contact Us CTA & Operations Sheet ── */}
				<div className={cn("flex items-center gap-2 sm:gap-2.5 shrink-0", logoCentered && "lg:order-3")}>
					{/* Theme Mode Switch — controlled via SITE_FEATURES.enableDarkMode */}
					{SITE_FEATURES.enableDarkMode && (
						<button
							type="button"
							onClick={() => setTheme(isDark ? "light" : "dark")}
							aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
							className="inline-flex size-9 sm:size-10 items-center justify-center rounded-lg bg-muted/80 text-foreground transition-colors hover:bg-muted active:translate-y-px cursor-pointer"
						>
							{isDark ? (
								<HugeiconsIcon
									icon={Sun01Icon}
									strokeWidth={2}
									className="size-4.5 text-primary"
								/>
							) : (
								<HugeiconsIcon
									icon={Moon02Icon}
									strokeWidth={2}
									className="size-4.5"
								/>
							)}
						</button>
					)}

					{/* Subtle Aura Lounge Entry */}
					{showPlay && (
						<Link
							href="/play"
							onClick={closeAll}
							title="Enter Aura Lounge — Interactive Studio"
							className="hidden sm:inline-flex items-center gap-1.5 rounded-lg border border-border/75 bg-background/80 px-3 py-2 text-xs font-mono font-medium text-foreground/80 transition-colors hover:border-primary/50 hover:text-foreground"
						>
							<span className="size-1.5 rounded-full bg-[#17ACBA]" />
							<span>Lounge</span>
						</Link>
					)}

					{/* Primary Contact Us CTA */}
					<Link
						href="/contact"
						onClick={closeAll}
						className="inline-flex items-center justify-center rounded-lg bg-primary text-primary-foreground px-4 sm:px-5 py-2 sm:py-2.5 text-xs sm:text-sm font-semibold transition-colors hover:bg-primary-hover shadow-xs active:translate-y-px"
					>
						<span>Contact Us</span>
					</Link>

					{/* Operations Info & Mobile Navigation Sheet */}
					<Sheet open={drawerOpen} onOpenChange={setDrawerOpen}>
						<SheetTrigger
							render={
								<button
									type="button"
									aria-label="Open navigation and contact details drawer"
									className="inline-flex size-9 sm:size-10 items-center justify-center rounded-lg bg-muted/80 text-foreground transition-colors hover:bg-muted active:translate-y-px cursor-pointer border-none"
								/>
							}
						>
							<HugeiconsIcon
								icon={Menu01Icon}
								strokeWidth={2}
								className="size-4.5 sm:size-5"
							/>
						</SheetTrigger>

						<SheetContent
							side="right"
							className="w-full sm:max-w-md p-0 flex flex-col justify-between overflow-y-auto bg-background border-l border-border/60 shadow-2xl"
						>
							<div className="flex flex-col h-full justify-between p-6 sm:p-8">
								<div>
									<SheetHeader className="p-0 mb-6 text-left">
										<SheetTitle className="text-xl font-medium font-heading lowercase tracking-[0.015em] text-foreground">
											<BrandLogo
												logoUrl={
													isDark
														? settings?.branding?.logoDarkUrl || "/logo/logo-light.svg"
														: settings?.branding?.logoLightUrl || "/logo/logo-primary.svg"
												}
												alt={settings?.branding?.logoAlt || "Aura"}
												brandName={global?.brandName || "aura"}
												heightPx={32}
												textClassName="text-foreground"
											/>
										</SheetTitle>
										<SheetDescription className="text-xs text-muted-foreground font-mono">
											{global?.tagline || "Strategic Customer Operations & Enterprise BPO"}
										</SheetDescription>
									</SheetHeader>

									{/* ── Mobile & Tablet Full Accordion Navigation ── */}
									<div className="lg:hidden mb-8">
										<span className="text-[11px] font-mono uppercase tracking-widest text-muted-foreground block mb-2">
											Navigation
										</span>

										{showServices && (
											<MobileNavGroup
												label={`Services (${String(HEADER_SERVICES_ITEMS.length).padStart(2, "0")})`}
												items={HEADER_SERVICES_ITEMS}
												isOpen={mobileGroup === "services"}
												onToggle={() =>
													setMobileGroup((prev) =>
														prev === "services" ? null : "services"
													)
												}
												onCloseDrawer={() => setDrawerOpen(false)}
											/>
										)}

										{(showIndustries || visibleSolutionsExtra.length > 0) && (
											<MobileNavGroup
												label="Solutions & Industries"
												items={[
													...(showIndustries ? HEADER_INDUSTRIES_ITEMS : []),
													...visibleSolutionsExtra,
												]}
												isOpen={mobileGroup === "solutions"}
												onToggle={() =>
													setMobileGroup((prev) =>
														prev === "solutions" ? null : "solutions"
													)
												}
												onCloseDrawer={() => setDrawerOpen(false)}
											/>
										)}

										{visibleAboutItems.length > 0 && (
											<MobileNavGroup
												label="About & Careers"
												items={visibleAboutItems}
												isOpen={mobileGroup === "about"}
												onToggle={() =>
													setMobileGroup((prev) =>
														prev === "about" ? null : "about"
													)
												}
												onCloseDrawer={() => setDrawerOpen(false)}
											/>
										)}

										<div className="pt-3 grid grid-cols-1 gap-1">
											{visibleMobileLinks.map((link) => (
												<Link
													key={link.label}
													href={link.href}
													onClick={() => setDrawerOpen(false)}
													className="flex items-center justify-between rounded-lg px-2 py-2.5 text-sm font-semibold font-heading text-foreground hover:bg-muted transition-colors"
												>
													<div className="flex items-center gap-2.5">
														<HugeiconsIcon
															icon={link.icon}
															strokeWidth={1.85}
															className="size-4 text-muted-foreground"
														/>
														<span>{link.label}</span>
													</div>
													<HugeiconsIcon
														icon={ArrowRight01Icon}
														strokeWidth={2}
														className="size-3.5 text-muted-foreground"
													/>
												</Link>
											))}
											{showPlay && (
												<Link
													href="/play"
													onClick={() => setDrawerOpen(false)}
													className="flex items-center justify-between rounded-lg border border-border/70 bg-muted/40 px-2.5 py-2.5 text-sm font-semibold font-heading text-foreground hover:border-primary/50 transition-colors mt-1"
												>
													<div className="flex items-center gap-2.5">
														<span className="size-2 rounded-full bg-[#17ACBA]" />
														<span>Aura Lounge</span>
													</div>
													<span className="font-mono text-[10px] uppercase tracking-wider text-[#17ACBA]">
														Play →
													</span>
												</Link>
											)}
										</div>
									</div>

									{/* ── Direct Dispatch & Global Hubs Info ── */}
									<div className="space-y-5">
										<span className="text-[11px] font-mono uppercase tracking-widest text-muted-foreground block border-b border-border/50 pb-2">
											Direct Dispatch &amp; Contacts
										</span>

										{contactRows.map((c) => {
											const icon =
												c.kind === "phone"
													? Call02Icon
													: c.kind === "email"
														? Mail01Icon
														: c.kind === "address"
															? Location01Icon
															: Clock01Icon;
											const href =
												c.kind === "phone"
													? `tel:${c.value.replace(/[^\d+]/g, "")}`
													: c.kind === "email"
														? `mailto:${c.value}`
														: null;
											return (
												<div key={c.id} className="flex items-start gap-3.5">
													<div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-muted text-foreground">
														<HugeiconsIcon icon={icon} strokeWidth={2} className="size-4" />
													</div>
													<div className="min-w-0">
														<span className="text-xs text-muted-foreground block font-medium">
															{c.label}
														</span>
														{href ? (
															<a
																href={href}
																className="text-sm font-semibold text-foreground hover:text-forest-surface dark:hover:text-primary transition-colors block mt-0.5 break-all"
															>
																{c.value}
															</a>
														) : (
															<p className="text-sm font-semibold text-foreground leading-snug mt-0.5">
																{c.value}
															</p>
														)}
													</div>
												</div>
											);
										})}
									</div>
								</div>

								{/* ── Drawer Bottom Socials & Briefing CTA ── */}
								<div className="pt-8 mt-8 border-t border-border/50">
									{socialRows.length > 0 && (
										<div className="flex items-center justify-between mb-5">
											<span className="text-xs font-mono text-muted-foreground">
												Follow {(global?.brandName || "Aura").toUpperCase()}
											</span>
											<div className="flex items-center gap-1.5">
												{socialRows.map((soc) => (
													<a
														key={soc.id}
														href={soc.url}
														target="_blank"
														rel="noopener noreferrer"
														aria-label={soc.label}
														className="flex size-8 items-center justify-center rounded-lg bg-muted text-muted-foreground hover:text-foreground transition-colors"
													>
														<SocialPlatformIcon platform={soc.platform} className="size-3.5" />
													</a>
												))}
											</div>
										</div>
									)}

									<Link
										href="/contact"
										onClick={() => setDrawerOpen(false)}
										className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-primary text-primary-foreground py-3 text-sm font-semibold transition-colors hover:bg-primary-hover active:translate-y-px shadow-xs"
									>
										<span>Book an Executive Briefing</span>
										<HugeiconsIcon icon={ArrowRight01Icon} strokeWidth={2} className="size-4" />
									</Link>
								</div>
							</div>
						</SheetContent>
					</Sheet>
				</div>
			</div>

			{/* ── Desktop Mega-Dropdown Backdrop Container ── */}
			{openMenu && (
				<div
					onMouseEnter={() => openWithIntent(openMenu)}
					onMouseLeave={closeWithIntent}
					className="hidden lg:block absolute left-0 right-0 top-full z-40 border-b border-border/70 bg-popover text-popover-foreground shadow-xl"
				>
					<div className="mx-auto max-w-7xl xl:max-w-[1480px] px-4 sm:px-6 lg:px-8 py-6">
						{/* Services Mega-Menu: Core Practices + Forest Engagement Panel */}
						{openMenu === "services" && (
							<div className="grid grid-cols-12 gap-8 items-stretch">
								<div className="col-span-8">
									<div className="flex items-center justify-between pb-3 mb-3 border-b border-border/60">
										<span className="font-mono text-[11px] font-bold uppercase tracking-[0.18em] text-muted-foreground">
											Core BPO Practices ({String(HEADER_SERVICES_ITEMS.length).padStart(2, "0")})
										</span>
										<Link
											href="/services"
											onClick={closeAll}
											className="inline-flex items-center gap-1 text-xs font-semibold text-foreground hover:text-forest-surface dark:hover:text-primary transition-colors"
										>
											<span>View all services</span>
											<HugeiconsIcon icon={ArrowRight01Icon} strokeWidth={2} className="size-3.5" />
										</Link>
									</div>

									<div className="grid grid-cols-2 gap-x-3 gap-y-1">
										{HEADER_SERVICES_ITEMS.map((item) => (
											<MegaMenuRow
												key={item.title}
												item={item}
												onSelect={closeAll}
											/>
										))}
									</div>
								</div>

								{/* Right Forest Engagement Panel */}
								<div className="col-span-4 rounded-xl bg-forest dark:bg-forest-surface/65 border border-forest-surface dark:border-white/12 p-5 text-white flex flex-col justify-between">
									<div>
										<span className="font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-primary block mb-2">
											Engagement Models
										</span>
										<h3 className="text-sm sm:text-base font-medium font-heading tracking-normal leading-snug mb-3">
											Capacity structured for your exact SLAs.
										</h3>
										<div className="divide-y divide-white/10 border-t border-white/10">
											{HEADER_ENGAGEMENT_MODELS.map((model) => (
												<Link
													key={model.title}
													href={model.href}
													onClick={closeAll}
													className="flex items-center justify-between py-2.5 text-xs hover:text-primary transition-colors"
												>
													<span className="font-semibold text-white">{model.title}</span>
													<span className="font-mono text-[11px] text-forest-muted">
														{model.detail}
													</span>
												</Link>
											))}
										</div>
									</div>

									<Link
										href="/contact"
										onClick={closeAll}
										className="mt-4 inline-flex items-center justify-between rounded-lg bg-primary px-4 py-2.5 text-xs font-semibold text-primary-foreground hover:bg-primary-hover transition-colors"
									>
										<span>Build a Dedicated Team</span>
										<HugeiconsIcon icon={ArrowRight01Icon} strokeWidth={2} className="size-3.5" />
									</Link>
								</div>
							</div>
						)}

						{/* Solutions Mega-Menu: Industries + Proof & Technical Tools */}
						{openMenu === "solutions" && (
							<div className="grid grid-cols-12 gap-8">
								<div className="col-span-5">
									<div className="flex items-center justify-between pb-3 mb-3 border-b border-border/60">
										<span className="font-mono text-[11px] font-bold uppercase tracking-[0.18em] text-muted-foreground">
											Specialized Industries
										</span>
										<Link
											href="/industries"
											onClick={closeAll}
											className="inline-flex items-center gap-1 text-xs font-semibold text-foreground hover:text-forest-surface dark:hover:text-primary transition-colors"
										>
											<span>All sectors</span>
											<HugeiconsIcon icon={ArrowRight01Icon} strokeWidth={2} className="size-3.5" />
										</Link>
									</div>
									{showIndustries && (
										<div className="grid grid-cols-1 gap-1">
											{HEADER_INDUSTRIES_ITEMS.map((item) => (
												<MegaMenuRow
													key={item.title}
													item={item}
													onSelect={closeAll}
												/>
											))}
										</div>
									)}
								</div>

								<div className="col-span-7 border-l border-border/60 pl-8">
									<div className="pb-3 mb-3 border-b border-border/60">
										<span className="font-mono text-[11px] font-bold uppercase tracking-[0.18em] text-muted-foreground">
											Enterprise Proof &amp; Technical Tools
										</span>
									</div>
									<div className="grid grid-cols-2 gap-1.5">
										{visibleSolutionsExtra.map((item) => (
											<MegaMenuRow
												key={item.title}
												item={item}
												onSelect={closeAll}
											/>
										))}
									</div>
								</div>
							</div>
						)}

						{/* About Mega-Menu: Company, Leadership & Careers */}
						{openMenu === "about" && (
							<div className="grid grid-cols-12 gap-8 items-center">
								<div className="col-span-8">
									<div className="pb-3 mb-3 border-b border-border/60">
										<span className="font-mono text-[11px] font-bold uppercase tracking-[0.18em] text-muted-foreground">
											Company &amp; Talent
										</span>
									</div>
									<div className="grid grid-cols-3 gap-3">
										{visibleAboutItems.map((item) => (
											<MegaMenuRow
												key={item.title}
												item={item}
												onSelect={closeAll}
											/>
										))}
									</div>
								</div>

								<div className="col-span-4 rounded-xl border border-border/70 bg-muted/40 p-5">
									<span className="font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-forest-surface dark:text-primary block mb-1.5">
										Dedicated Delivery
									</span>
									<p className="text-sm font-semibold font-heading text-foreground mb-1">
										People-First BPO Operations
									</p>
									<p className="text-xs text-muted-foreground leading-relaxed">
										Dedicated full-time specialists aligned to Americas, EMEA, and APAC hours with weekly QA reviews and transparent reporting.
									</p>
								</div>
							</div>
						)}
					</div>
				</div>
			)}
		</header>
	);
}

export default MarketingHeader;
