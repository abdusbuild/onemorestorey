// Questions shown on the contact page. Any text in [brackets] is a placeholder:
// it is highlighted on the page and the question is left out of search-engine
// structured data until every placeholder in its answer is replaced.
export const faqs: [question: string, answer: string][] = [
  [
    'Which areas do you work in?',
    'The studio is in Sonipat, and we work across Delhi NCR, with clients in Delhi, Gurugram, Rohtak and Sonipat. For projects further away, ask us. Travel for site visits outside the region is usually agreed in the fee proposal.',
  ],
  [
    'Can you add a floor to my existing house?',
    'Yes. It is where our name comes from. We visit the house first and have the existing structure checked by a structural engineer before we draw anything. If the house can take it, we design the new floor, the stair up to it and how it connects to the floors below.',
  ],
  [
    'Do you take interiors-only or 3D-only projects?',
    'Yes. We do architecture, interiors and 3D visualisation together or on their own. Interiors-only and 3D-only work is priced on its own scope.',
  ],
  [
    'Do you take commercial and institutional projects?',
    'Yes. Alongside homes we design shops, offices, restaurants and institutional buildings, from the layout to lighting and joinery.',
  ],
  [
    'How are your fees worked out?',
    'Architects in India usually charge either a percentage of the construction cost, a rate per square foot, or a fixed fee for a defined scope. The Council of Architecture publishes a scale of charges that many practices use as a reference. Which one suits your project depends on its size and scope. We send you a written fee proposal after the first meeting, before any design work starts, with payments split across the stages of the work.',
  ],
  [
    'How long does design take?',
    'It depends on the size of the project and how quickly decisions get made. As a rough guide, a house usually takes a few months from the first meeting to working drawings, and an interior a few weeks to a couple of months. We give you a timeline in the fee proposal.',
  ],
  [
    'Do you help with approvals?',
    'Yes. We prepare the drawings that the local authority needs for building plan approval, and help you through the submission. The rules and timelines differ between Delhi, Gurugram, Rohtak and Sonipat, so we check them for your plot at the start.',
  ],
  [
    'Do you oversee construction?',
    'Yes. We visit the site at the important stages of construction to check the work against the drawings and answer the contractor\'s questions, until handover. We can also suggest contractors we have worked with.',
  ],
  [
    'What should I have ready for the first meeting?',
    'Your plot size or the drawings of your existing building, a rough budget, the timeline you have in mind, and pictures of anything you like. None of it is required to get in touch.',
  ],
]

export const hasPlaceholder = (s: string) => s.includes('[')
