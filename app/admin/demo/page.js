import { notFound } from 'next/navigation';
import TestViewBar, { testViewEnabled } from '../../components/TestViewBar';
import TestEditor from './TestEditor';

export const metadata = { title: 'Test admin view | WINLEAP', robots: { index: false, follow: false } };
export const dynamic = 'force-dynamic';

export default async function DemoAdminPage({ searchParams }) {
  if (!testViewEnabled()) notFound();
  const showSamples = (await searchParams).samples === '1';
  return <TestEditor key={String(showSamples)} showSamples={showSamples} banner={<TestViewBar admin showAdminSwitch canShowSamples showSamples={showSamples} />} />;
}
