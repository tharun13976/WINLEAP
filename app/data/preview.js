const formats = {
  circles: ['Conversation circle', 'lilac'],
  workshops: ['Workshop', 'lime'],
  talks: ['Guest talk', 'peach'],
};

function makeEntries(rows, label) {
  return rows.map(([id, title, industries, motif, description, date, image]) => ({
    id, title, industries, motif, description, date, image,
    format: label ?? formats[motif][0], theme: formats[motif][1], sample: true,
  }));
}

export const previewEvents = makeEntries([
  ['better-questions', 'What makes a better question?', ['technology', 'education'], 'circles', 'Compare ways to help learners ask better questions without giving away the answer.', 'Example date: 16 Jan'],
  ['cooler-neighborhoods', 'Planning cooler neighbourhoods', ['climate', 'design'], 'workshops', 'Sketch two shade plans and compare them with local observations.', 'Example date: 30 Jan'],
  ['care', 'Giving care teams time back', ['health', 'business'], 'talks', 'Compare administrative workflows and identify which steps still need staff review.', 'Example date: 13 Feb'],
  ['plain-language', 'Writing plain-language instructions', ['design', 'health'], 'workshops', 'Draft clearer instructions, then ask a partner to try following them.', 'Example date: 27 Feb'],
  ['repair', 'What makes repair easier?', ['climate', 'business'], 'circles', 'Discuss where a troubleshooting guide can help and when a repair needs expert advice.', 'Example date: 13 Mar'],
  ['learning-outside', 'Keeping a digital field notebook', ['education', 'climate'], 'talks', 'Explore how learners could organize ecology observations without treating guesses as facts.', 'Example date: 27 Mar'],
  ['accessible-prototypes', 'Testing prototypes for accessibility', ['technology', 'design'], 'workshops', 'Try an interactive prototype and check how it works with different access needs.', 'Example date: 10 Apr'],
  ['better-metrics', 'Choosing useful pilot metrics', ['business', 'education'], 'circles', 'Compare ways to measure a pilot project without rewarding speed at the expense of quality.', 'Example date: 24 Apr'],
  ['heat-health', 'Designing helpful heat alerts', ['health', 'climate'], 'talks', 'Explore how to check draft heat alerts for clarity, accuracy, and accessibility.', 'Example date: 8 May'],
  ['trust', 'Trust at the decision handoff', ['technology', 'health'], 'circles', 'Discuss what information people need when software hands a decision back to a human.', 'Example date: 22 May'],
  ['price-access', 'Estimating the cost of a pilot project', ['business', 'design'], 'workshops', 'Map the time, oversight, and accessibility costs that a software quote may miss.', 'Example date: 5 Jun'],
  ['feedback', 'Feedback learners can use', ['education', 'technology'], 'talks', 'Compare feedback drafts and decide which changes an educator should make before sharing.', 'Example date: 19 Jun'],
]);

const meetingSketch = { src: '/preview/meeting-sketch.svg', alt: 'Illustrated mock snapshot of a discussion table with notebooks, sticky notes, and mugs' };

export const previewRecaps = makeEntries([
  ['first-circle', 'A circle about creative work', ['design', 'technology'], 'circles', 'Sample takeaway: share a collaborative draft early and be clear about what you made yourself.', 'Archive example 01', meetingSketch],
  ['food-loop', 'Mapping food surplus', ['climate', 'business'], 'workshops', 'A sample recap about checking proposed redistribution routes against real logistics.', 'Archive example 02'],
  ['patient-language', 'Reviewing draft patient instructions', ['health', 'education'], 'talks', 'Sample takeaway: verify the facts first, then ask readers to explain the next step in their own words.', 'Archive example 03'],
  ['public-space', 'How do you audit a public space?', ['design', 'climate'], 'circles', 'A sample recap on comparing a proposed audit checklist with local knowledge and on-site accessibility observations.', 'Archive example 04'],
  ['care-queues', 'A digital assistant prototype for waiting rooms', ['health', 'design'], 'workshops', 'A sample recap about testing whether a prototype can explain wait times clearly without making promises.', 'Archive example 05', meetingSketch],
  ['maintenance', 'Maintaining digital tools after launch', ['technology', 'business'], 'talks', 'Sample takeaway: give someone responsibility for monitoring failures after a pilot project goes live.', 'Archive example 06'],
  ['lesson-swap', 'One lesson, several versions', ['education', 'design'], 'workshops', 'A sample recap about adapting a learning activity and reviewing each version for accuracy.', 'Archive example 07'],
  ['climate-data', 'Checking a modelled climate map', ['climate', 'technology'], 'talks', 'Sample takeaway: compare model output with local observations before drawing conclusions.', 'Archive example 08'],
  ['small-team', 'Choosing what a small team should automate', ['business', 'education'], 'circles', 'A sample recap comparing low-risk experiments with decisions that need wider input.', 'Archive example 09', meetingSketch],
  ['access-audit', 'Auditing interfaces for accessibility', ['design', 'health'], 'workshops', 'Sample takeaway: test an interface with people and assistive tools; do not rely on an automated score alone.', 'Archive example 10'],
  ['shift-change', 'Reviewing digital shift notes', ['health', 'technology'], 'talks', 'A sample recap about keeping human review in place and avoiding real patient information in practice exercises.', 'Archive example 11'],
  ['second-life', 'Finding new homes for reusable equipment', ['climate', 'business'], 'circles', 'Sample takeaway: confirm availability and safety before acting on a suggested match.', 'Archive example 12'],
], 'Sample recap');

export const previewIssues = makeEntries([
  ['january-note', 'What makes a use case worth sharing?', ['education', 'business'], 'talks', 'Try explaining the problem, the evidence that the change helped, and what you would not automate.', 'January · Issue 01'],
  ['february-note', 'The value of a rough draft', ['design', 'technology'], 'workshops', 'This issue’s exercise: show an early draft and identify which decisions still need your judgment.', 'February · Issue 02'],
  ['march-note', 'What makes repair easier?', ['climate', 'business'], 'circles', 'Compare troubleshooting suggestions against a manufacturer’s instructions.', 'March · Issue 03'],
  ['april-note', 'Designing a clearer handoff', ['health', 'design'], 'workshops', 'Try writing a handoff that marks what the system inferred and what a person has confirmed.', 'April · Issue 04'],
  ['may-note', 'Learning in public', ['education', 'technology'], 'talks', 'Share one experiment that failed and explain what you changed in response.', 'May · Issue 05'],
  ['june-note', 'Studying public spaces', ['climate', 'design'], 'circles', 'Compare remote observations with a walk through the space itself.', 'June · Issue 06'],
  ['july-note', 'More time for care?', ['health', 'business'], 'talks', 'Identify one administrative task to test using fictional data and measure the time needed for review.', 'July · Issue 07'],
  ['august-note', 'Start with the question, not the tool', ['technology', 'education'], 'circles', 'Write down the problem before choosing a tool, then ask a colleague what you missed.', 'August · Issue 08'],
  ['september-note', 'Checking summaries of heat guidance', ['climate', 'health'], 'talks', 'Compare a generated summary with official guidance and check whether it misses important details.', 'September · Issue 09'],
  ['october-note', 'Finding hidden technology costs', ['business', 'design'], 'workshops', 'Map subscriptions, review time, and accessibility work before calling a pilot project cheaper.', 'October · Issue 10'],
  ['november-note', 'A useful disagreement about technology in learning', ['education', 'health'], 'circles', 'Restate a colleague’s concern about a digital tool before explaining where you agree or disagree.', 'November · Issue 11'],
  ['december-note', 'What to keep, change, or stop in pilot projects', ['technology', 'climate', 'business'], 'workshops', 'Close the sample year by reviewing which experiments saved time, improved quality, or should stop.', 'December · Issue 12'],
], 'Preview issue');

export const previewHonourees = [
  { name: 'The technology educator', role: 'Guest speaker · Foundations', sample: true },
  { name: 'The creative practitioner', role: 'Circle host · Creative Work', sample: true },
  { name: 'The community nurse', role: 'Workshop guest · Healthcare', sample: true },
  { name: 'The urban ecologist', role: 'Workshop facilitator · Climate', sample: true },
  { name: 'The cooperative founder', role: 'Guest speaker · Work', sample: true },
  { name: 'The adult educator', role: 'Circle facilitator · Education', sample: true },
];

export const previewSocials = ['LinkedIn', 'Instagram', 'YouTube', 'Discord'].map((label) => ({ label }));
