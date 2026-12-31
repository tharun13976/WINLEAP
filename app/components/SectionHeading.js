export default function SectionHeading({ number, label, title, intro, id }) {
  return (
    <div className="section-heading" data-scroll-reveal>
      <p className="eyebrow"><span>{number} /</span> {label}</p>
      <h2 id={id}>{title}</h2>
      {intro && <p className="section-intro">{intro}</p>}
    </div>
  );
}
