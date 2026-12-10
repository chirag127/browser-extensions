import { SitePageView, sitePageMetadata } from '@/components/docs/SitePageView';

export const metadata = sitePageMetadata('changelog');

export default function ChangelogPage() {
  return <SitePageView path="changelog" />;
}
