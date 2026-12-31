import HeroSpotlight from './HeroSpotlight';

export default function CommunityArt() {
  return (
    <HeroSpotlight>
      <svg viewBox="0 0 480 388" role="img" aria-label="Three people bring different ideas together around a teal conversation table.">
        <defs>
          <pattern id="art-grid" width="28" height="28" patternUnits="userSpaceOnUse">
            <path d="M28 0H0v28" fill="none" stroke="#17364e" strokeOpacity=".12" />
          </pattern>
        </defs>
        <path fill="url(#art-grid)" d="M0 0h480v388H0z" />
        <g stroke="#112a40" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round">
          <path d="M42 177C51 75 129 42 226 46s208 56 210 157c1 82-78 131-180 137S31 303 42 177Z" fill="none" strokeDasharray="4 9" />
          <g className="art-bubble">
            <path d="M57 74h86a14 14 0 0 1 14 14v31a14 14 0 0 1-14 14h-23l-20 17v-17H57a14 14 0 0 1-14-14V88a14 14 0 0 1 14-14Z" fill="#f7fbff" />
            <path d="M62 98h75m-75 14h52" fill="none" />
          </g>
          <g className="art-bubble art-bubble-late">
            <path d="M350 57h61a18 18 0 0 1 18 18v21a18 18 0 0 1-18 18h-17l-17 17v-17h-27a18 18 0 0 1-18-18V75a18 18 0 0 1 18-18Z" fill="#e5c7aa" />
            <path d="m363 86 9 9 20-21" fill="none" />
          </g>
          <path d="M179 169c0-30 23-48 57-48 33 0 60 22 60 51v54H179Z" fill="#f7fbff" />
          <circle cx="236" cy="109" r="28" fill="#e5c7aa" />
          <path d="M210 105c-5-27 35-39 52-15-12 7-31 11-52 9Z" fill="#112a40" />
          <path d="M221 114h.1m24 0h.1m-18 9q6 6 13 0" fill="none" />
          <ellipse cx="241" cy="228" rx="151" ry="64" fill="#112a40" />
          <ellipse cx="241" cy="218" rx="151" ry="64" fill="#98ddca" />
          <path d="m212 202 43-10 15 25-46 10Z" fill="#f7fbff" />
          <path d="m225 205 24-6m-20 13 20-5" fill="none" />
          <path d="M295 211h23v18a11.5 11.5 0 0 1-23 0Zm23 3h5q11 5-5 12" fill="#f7fbff" />
          <path d="M132 247c-38 0-66 23-66 58v17q55 23 111 0v-24c0-27-19-51-45-51Z" fill="#e5c7aa" />
          <circle cx="125" cy="231" r="27" fill="#f7fbff" />
          <path d="M101 225c-4-20 12-32 27-29 14 1 23 9 25 24-16-2-26-8-32-14-2 12-12 16-20 19Z" fill="#112a40" />
          <path d="M116 233h.1m19 0h.1m-15 9q6 5 12-1m24 24 29-27" fill="none" />
          <path d="M369 249c-31 0-58 26-58 56v21q56 22 108-4v-20c0-31-21-53-50-53Z" fill="#f7fbff" />
          <circle cx="370" cy="230" r="28" fill="#e5c7aa" />
          <path d="M343 226c-6-28 29-38 36-22 13-5 25 12 17 22-15 0-23-11-24-15-5 8-16 12-29 15Z" fill="#112a40" />
          <path d="M358 230h.1m20 0h.1m-15 9q6 6 13-1m-51 33-24-22" fill="none" />
          <path d="M207 320v25m-13-13h26m190-186v25m-13-13h26" fill="none" />
          <path d="m278 48 5-15 5 15 15 5-15 5-5 15-5-15-15-5Z" fill="#98ddca" />
        </g>
      </svg>
      <figcaption><span>FIG. 01</span> Different perspectives, one table.</figcaption>
    </HeroSpotlight>
  );
}
