export default function FeaturedMeet({ meet, industries }) {
  if (!meet) return null;
  const topics = industries.filter(({ id }) => meet.industries.includes(id));

  return (
    <div className="featured-band">
      <section className="wrap featured-meet" aria-labelledby="featured-title">
        <div data-scroll-reveal>
          <p className="eyebrow"><span aria-hidden="true">01</span> FEATURED MEET</p>
          <h2 id="featured-title">{meet.title}</h2>
          <p>{meet.description}</p>
        </div>
        <div className="featured-details">
          {meet.sample && <span className="sample-label">Sample meet</span>}
          {meet.date && <p><strong>{meet.date}</strong></p>}
          <p>{meet.format}{topics.length ? ` · ${topics.map(({ label }) => label).join(', ')}` : ''}</p>
          {meet.url ? <a className="button button-dark" href={meet.url}>{meet.linkText || 'View meet details'} <span aria-hidden="true">↗</span></a> : <a className="button button-dark" href="#events">Explore upcoming meets <span aria-hidden="true">↓</span></a>}
        </div>
      </section>
    </div>
  );
}
