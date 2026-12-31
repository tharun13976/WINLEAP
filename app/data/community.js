import { previewEvents, previewHonourees, previewIssues, previewRecaps, previewSocials } from './preview';

export { industries } from './industries.mjs';

export const formats = [
  { id: 'circles', mark: '○', title: 'Conversation circles', text: 'Start with a short idea or talk, then open up a small-group conversation where everyone gets a turn.', prompt: 'Bring one question you’d enjoy hearing different perspectives on.' },
  { id: 'workshops', mark: '✳', title: 'Hands-on workshops', text: 'Learn by making something together. Bring a question, try a tool, and share what worked.', prompt: 'Think of a small problem you could sketch or prototype in one session.' },
  { id: 'talks', mark: '↗', title: 'Guest talks', text: 'Hear one clear idea from someone doing interesting work, then ask the questions you came with.', prompt: 'Ask the speaker what surprised them when they first tried their idea.' },
];

export const eventGroups = [
  {
    id: 'events', number: '04', label: 'THE CALENDAR', title: 'Upcoming events',
    intro: 'A preview of the kinds of conversations we’d like to host. Dates and registration aren’t open yet.',
    empty: 'No upcoming events listed for this topic yet.',
    entries: previewEvents,
  },
  {
    id: 'past-meets', number: '05', label: 'THE ARCHIVE', title: 'Past meets & snapshots',
    intro: 'No past meetings have been published yet. These sample recaps show how the archive will look; the illustrations are not event photos.',
    empty: 'No past meet recaps listed for this topic yet.',
    entries: previewRecaps,
  },
  {
    id: 'newsletter', number: '06', label: 'THE MONTHLY NOTE', title: 'The WINLEAP newsletter',
    intro: 'A planned monthly digest of questions from the room, useful reads, and what’s coming next. No mailing list is open yet.',
    empty: 'No newsletter issues listed for this topic yet.',
    entries: previewIssues,
  },
];

export const roadmap = [
  { quarter: 'Q1', title: 'Find our rhythm', text: 'Pilot small conversation circles and ask attendees what they’d like more of.' },
  { quarter: 'Q2', title: 'Try more formats', text: 'Add workshops, invite guest speakers, and start a monthly newsletter.' },
  { quarter: 'Q3', title: 'Put ideas into practice', text: 'Compare small experiments across fields and share what worked, what didn’t, and why.' },
  { quarter: 'Q4', title: 'Share what we learned', text: 'Publish a year-in-review and use community feedback to plan the next year.' },
];

// Replace preview listings with confirmed links and invitees who have agreed to be listed.
export const honourees = previewHonourees;
export const socialLinks = previewSocials;
