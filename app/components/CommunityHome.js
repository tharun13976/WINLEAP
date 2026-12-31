import CommunityView from './CommunityView';
import { loadPublicContent } from '../lib/contentStore';

export default async function CommunityHome({ banner, management, showSamples = false }) {
  const content = await loadPublicContent({ showSamples });
  return <CommunityView {...{ banner, management, content }} />;
}
