export default function MeetFormats({ formats }) {
  return (
    <div className="card-grid format-grid">
      {formats.map(({ id, mark, title, text, prompt }, index) => (
        <details key={id} name="winleap-meet-formats" className={`format-card ${id}`} data-scroll-reveal="card" data-reveal-order={index}>
          <summary>
            <span className="format-top"><span aria-hidden="true">{mark}</span><span>FORMAT 0{index + 1}</span></span>
            <span className="format-title">{title}<span className="format-toggle" aria-hidden="true" /></span>
          </summary>
          <div className="format-details">
            <p>{text}</p>
            <p><strong>Try this:</strong> {prompt}</p>
          </div>
        </details>
      ))}
    </div>
  );
}
