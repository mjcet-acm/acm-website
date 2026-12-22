// The chapter's past events, approved by the user on 2026-12-22. Seeded once into Admin > Events.
// Start times are unknown, so each starts at midnight India time and the site shows the date only.

export type SeedEvent = {
  slug: string
  title: string
  date: string
  eventType: 'workshop' | 'contest' | 'webinar' | 'symposium'
  venue: string
  summary: string
  details: string[]
}

export const pastEvents: SeedEvent[] = [
  {
    slug: 'huntopia',
    title: 'Huntopia',
    date: '2025-11-17',
    eventType: 'contest',
    venue: 'Ghulam Ahmed Hall',
    summary: 'A treasure hunt of puzzles, clues and campus-wide exploration.',
    details: [
      'Teams of two to four played three rounds that tested quick thinking, creativity and teamwork.',
      'Round 1, Head Rush: guessing actions and clues. Round 2, Wrong It Up: only wrong answers count. Round 3, Decode and Discover: a treasure hunt across campus.',
    ],
  },
  {
    slug: 'hello-world-4',
    title: 'Hello World 4.0',
    date: '2025-09-23',
    eventType: 'symposium',
    venue: 'Seminar Hall, Block 4',
    summary: 'An introduction to modern technologies, career paths and real-world applications.',
    details: [
      'Sessions covered web development, AI and machine learning, cybersecurity, game development, AR and VR, blockchain, cloud and DevOps.',
      'A Google Student Ambassador led a hands-on Gemini workshop on AI tools and building a chatbot.',
    ],
  },
  {
    slug: 'designverse',
    title: 'DesignVerse',
    date: '2025-06-24',
    eventType: 'contest',
    venue: 'Seminar Hall',
    summary: 'A creative design and deploy challenge.',
    details: [
      'Participants competed in poster design, animation and web design under time limits.',
      'Judges looked at originality, usability and creativity.',
    ],
  },
  {
    slug: 'ai-unlocked',
    title: 'AI Unlocked',
    date: '2024-12-23',
    eventType: 'workshop',
    venue: 'Seminar Hall and CACI / AI Labs',
    summary: 'A hands-on AI workshop followed by a practical competition.',
    details: [
      'A morning workshop introduced AI tools, automation and everyday use cases.',
      'A practical competition followed, where participants applied what they had learned.',
    ],
  },
  {
    slug: 'trials-of-triumph',
    title: 'Trials of Triumph',
    date: '2024-11-19',
    eventType: 'contest',
    venue: 'IT Seminar Hall (Room 5606)',
    summary: 'A multi-round competition of wit, teamwork and problem solving.',
    details: [
      'Teams competed in elimination rounds of tech trivia, logic puzzles and clue hunts.',
      'Round 1, Trivia Toss: a quiz. Round 2, Mystic Minds: identity guessing. Round 3, Cypher Hunt: a treasure chase on campus.',
    ],
  },
  {
    slug: 'hello-world',
    title: 'Hello World',
    date: '2024-10-05',
    eventType: 'webinar',
    venue: 'MSS Lab',
    summary: 'An introduction to technology domains and career paths.',
    details: [
      'Guest speaker Mohammed Saif ul Hasan of ServiceNow discussed web development, game development, robotics and AI.',
      'The session closed with questions and personal guidance.',
    ],
  },
  {
    slug: 'sofiverse',
    title: 'SoFiVerse',
    date: '2023-12-28',
    eventType: 'webinar',
    venue: 'Seminar Hall',
    summary: 'A knowledge-sharing session on innovation and entrepreneurship in tech.',
    details: [
      'Speakers shared their startup journeys, product building, and lessons from failures and successes.',
      'Topics included validating ideas, fundraising and scaling.',
    ],
  },
]
