import Link from 'next/link';

export const testViewEnabled = () => process.env.NODE_ENV === 'development' && process.env.WINLEAP_TEST_VIEW === 'true';

export default function TestViewBar({ admin = false, showAdminSwitch = false, canShowSamples = false, showSamples = false }) {
  const path = admin ? '/admin/demo' : '/';
  const otherView = admin ? '/' : '/admin/demo';
  const sampleQuery = '?samples=1';
  return (
    <div className="test-view-bar">
      <span>Testing mode · viewing as <strong>{admin ? 'admin (sandbox)' : 'public visitor'}</strong></span>
      {showAdminSwitch && <Link className="button" href={otherView + (showSamples ? sampleQuery : '')}>{admin ? 'Return to public view' : 'Open admin sandbox'}</Link>}
      {canShowSamples && <Link className="button" href={path + (showSamples ? '' : sampleQuery)}>{showSamples ? 'Hide sample data' : 'Show sample data'}</Link>}
    </div>
  );
}
