import type { SiteSettingsPayload } from "@workspace/db";
import { MarketingHeader } from "@/components/marketing/layout/header";
import { MarketingFooter } from "@/components/marketing/layout/footer";
import { WhatsAppFloat } from "@/components/marketing/layout/whatsapp-float";
import { getCachedSection, getGlobalSiteCmsData } from "@/lib/cms/server";

export default async function MarketingLayout({
	children,
}: {
	children: React.ReactNode;
}) {
	const [global, settings] = await Promise.all([
		getGlobalSiteCmsData(),
		getCachedSection<SiteSettingsPayload>("site.settings"),
	]);

	const theme = settings?.theme;
	const cssVars = theme
		? `:root {
  --forest: ${theme.forestColor};
  --forest-surface: ${theme.forestSurfaceColor};
  --primary: ${theme.primaryColor};
  --primary-hover: ${theme.primaryHoverColor};
  --accent: ${theme.primaryColor};
  --ring: ${theme.primaryColor};
  --background: ${theme.backgroundColor};
}`
		: "";

	return (
		<div className="relative flex min-h-screen flex-col">
			{cssVars ? <style dangerouslySetInnerHTML={{ __html: cssVars }} /> : null}
			<MarketingHeader global={global} settings={settings} />
			<main id="page-content" className="flex-1 w-full">
				{children}
			</main>
			<MarketingFooter global={global} settings={settings} />
			<WhatsAppFloat whatsapp={settings?.whatsapp} />
		</div>
	);
}
