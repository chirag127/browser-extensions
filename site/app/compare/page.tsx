import { SitePageView, sitePageMetadata } from '@/components/docs/SitePageView';

export const metadata = sitePageMetadata('compare');

export default function ComparePage() {
  return <SitePageView path="compare" />;
}
