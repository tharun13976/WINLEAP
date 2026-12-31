import CommunityHome from './components/CommunityHome';
import TestViewBar, { testViewEnabled } from './components/TestViewBar';
import { samplePreviewEnabled } from './lib/contentStore';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

export default async function HomePage({ searchParams }) {
  const showAdminSwitch = testViewEnabled();
  const canShowSamples = samplePreviewEnabled();
  const showSamples = canShowSamples && (await searchParams).samples === '1';
  return <CommunityHome showSamples={showSamples} banner={showAdminSwitch || canShowSamples ? <TestViewBar {...{ showAdminSwitch, canShowSamples, showSamples }} /> : null} />;
}
