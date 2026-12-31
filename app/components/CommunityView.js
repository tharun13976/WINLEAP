import CommunityArt from './CommunityArt';
import CommunityExplorer from './CommunityExplorer';
import FeaturedMeet from './FeaturedMeet';
import MeetFormats from './MeetFormats';
import ScrollReveal from './ScrollReveal';
import SectionHeading from './SectionHeading';
import SiteHeader from './SiteHeader';
import * as defaults from '../data/community';
import { selectFeaturedMeet } from '../data/explorerState.mjs';
import { homeCopy } from '../data/homeCopy.mjs';
import { applyPublicContent } from '../lib/publicContent.mjs';
import { defaultBenefits } from '../data/editorDefaults';

export default function CommunityView({ banner, management, content, resolveMedia, privatePreview = false }) {
  const { copy, groups, benefits, formats, roadmap, honourees, socialLinks, industries } = applyPublicContent({
    ...defaults, copy: homeCopy, groups: defaults.eventGroups, benefits: defaultBenefits,
  }, content, resolveMedia);

  const featured = selectFeaturedMeet(groups);
  const officialSocials = socialLinks.filter(({ url }) => Boolean(url));

  return (
    <div className="community-site">
      <div id="top" />
      {banner}
      <SiteHeader canManage={Boolean(management)} hasHonourees={honourees.length > 0} />
      <main id="main-content" tabIndex={-1}>
        <ScrollReveal rootId="main-content" />
        <section className="hero-band" aria-labelledby="hero-title">
          <div className="wrap hero">
            <div className="hero-copy">
              <p className="eyebrow hero-label"><span aria-hidden="true">✳</span> {copy.eyebrow}</p>
              <h1 id="hero-title">{copy.heroTitle} <em>{copy.heroAccent}</em></h1>
              <p className="hero-intro">{copy.heroIntro}</p>
              <div className="hero-actions">
                <a className="button button-dark" href="#events">{copy.eventsAction} <span aria-hidden="true">↗</span></a>
                <a className="text-link" href="#community">{copy.communityAction} <span aria-hidden="true">↓</span></a>
              </div>
            </div>
            <CommunityArt />
          </div>
        </section>

        <FeaturedMeet meet={featured} industries={industries} />

        <section className="wrap section about" id="community" tabIndex={-1} aria-labelledby="community-title">
          <SectionHeading number="02" label="THE COMMUNITY" title={copy.communityTitle} id="community-title" intro={copy.communityIntro} />
          <div className="benefits">
            {benefits.map(([number, title, text], index) => (
              <div className="benefit" key={number} data-scroll-reveal data-reveal-order={index}><span aria-hidden="true">{number}</span><div><h3>{title}</h3><p>{text}</p></div></div>
            ))}
          </div>
        </section>

        <div className="formats-band">
          <section className="wrap section" id="formats" tabIndex={-1} aria-labelledby="formats-title">
            <SectionHeading number="03" label="WAYS TO MEET" title={copy.formatsTitle} id="formats-title" intro={copy.formatsIntro} />
            <MeetFormats formats={formats} />
          </section>
        </div>

        <CommunityExplorer groups={groups} industries={industries} unavailable={content.mode === 'unavailable'} syncUrl={!privatePreview} />

        <div className="roadmap-band">
          <section className="wrap section" id="roadmap" tabIndex={-1} aria-labelledby="roadmap-title">
            <SectionHeading number="07" label="ONE-YEAR OUTLOOK" title={copy.roadmapTitle} id="roadmap-title" intro={copy.roadmapIntro} />
            <ol className="roadmap">
              {roadmap.map(({ quarter, title, text }, index) => <li key={quarter} data-scroll-reveal="card" data-reveal-order={index}><span>{quarter}</span><h3>{title}</h3><p>{text}</p></li>)}
            </ol>
          </section>
        </div>

        {honourees.length > 0 && <section className="wrap section honours" id="honour-wall" tabIndex={-1} aria-labelledby="honour-title">
          <SectionHeading number="08" label="WALL OF HONOUR" title={copy.honoursTitle} id="honour-title" intro={copy.honoursIntro} />
          <ul className="card-grid honour-list">{honourees.map(({ id, name, role, sample }, index) => <li key={id ?? name} data-scroll-reveal="card" data-reveal-order={index % 3}>{sample && <span className="sample-label">Sample invitee</span>}<h3>{name}</h3><p>{role}</p></li>)}</ul>
        </section>}
        <section className="wrap closing-section" aria-labelledby="closing-title">
          <div className="closing-card" data-scroll-reveal>
            <div><h2 id="closing-title">{copy.closingTitle}</h2><p>{copy.closingText}</p></div>
            <div className="closing-actions">
              <a className="button button-dark" href="#events">{copy.eventsAction} <span aria-hidden="true">↑</span></a>
              {officialSocials.map(({ id, label, url }) => <a className="text-link" key={id ?? label} href={url}>{label} <span aria-hidden="true">↗</span></a>)}
            </div>
          </div>
        </section>
        {management && <div id="manage-content" className="management-area" tabIndex={-1}>{management}</div>}
      </main>

      <footer className="site-footer" id="socials">
        <div className="wrap footer-inner">
          <div><a className="wordmark" href="#top"><span className="brand-mark" aria-hidden="true">✳</span> WINLEAP<span className="wordmark-dot">.</span></a><p>{copy.footerTagline}</p></div>
          <div><h2>{copy.socialsTitle}</h2>{!socialLinks.some(({ url }) => url) && <p>Official social links aren’t available.</p>}{socialLinks.length > 0 && <ul>{socialLinks.map(({ id, label, url }) => <li key={id ?? label}>{url ? <a href={url}>{label} ↗</a> : <span>{label} · Sample listing</span>}</li>)}</ul>}</div>
          <div><h2>More to explore</h2><ul><li><a href="#roadmap">One-year outlook</a></li>{honourees.length > 0 && <li><a href="#honour-wall">Wall of honour</a></li>}<li><a href="#top">Back to top ↑</a></li></ul></div>
        </div>
      </footer>
    </div>
  );
}
