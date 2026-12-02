// Archetypes, quiz questions and quest types. Edit here to change the content.
export const A = {
 "warrior": {
  "n": "Warrior",
  "c": "#DC143C",
  "sub": "Strategist, Champion, Knight, Sentinel",
  "gift": "Disciplined and dependable. Serves the cause and sees the mission through.",
  "gap": "Can follow orders without asking if they are right. Struggles to rest.",
  "shadow": "The Mercenary: follows any order, hard to the point of cruelty.",
  "fear": "Failing the mission or showing cowardice.",
  "without": "Without the Rebel, fights loyally for an unjust cause.",
  "needs": [
   "rebel",
   "healer"
  ]
 },
 "challenger": {
  "n": "Challenger",
  "c": "#B5651D",
  "sub": "Protector, Competitor, Defender, Chieftain",
  "gift": "Protects their people and stands up to bullies. Takes charge when things go wrong.",
  "gap": "Hates feeling vulnerable. Can push too hard and take over.",
  "shadow": "The Dictator: dominates and intimidates.",
  "fear": "Being controlled, trapped or made vulnerable.",
  "without": "Without the Healer, protects people by flattening them.",
  "needs": [
   "healer",
   "sage"
  ]
 },
 "entertainer": {
  "n": "Entertainer",
  "c": "#E6B000",
  "sub": "Performer, Charmer, Humorist, Showrunner",
  "gift": "Lifts morale and draws people and attention to the cause.",
  "gap": "Loses interest without an audience. Avoids dull detail work.",
  "shadow": "The Show-off: needs attention at any cost, mocks others for a laugh.",
  "fear": "Being ignored or boring.",
  "without": "Without the Engineer, lots of buzz and nothing delivered.",
  "needs": [
   "engineer",
   "leader"
  ]
 },
 "healer": {
  "n": "Healer",
  "c": "#2FAE6B",
  "sub": "Empath, Restorer, Counselor, Provider",
  "gift": "Notices who is struggling and restores people and relationships.",
  "gap": "Carries too much of other people's load. Avoids conflict and hard calls.",
  "shadow": "The Martyr: gives until empty, then resents it.",
  "fear": "Someone suffering and not being able to help.",
  "without": "Without the Challenger, soothes every hurt but never stops the cause.",
  "needs": [
   "challenger",
   "leader"
  ]
 },
 "engineer": {
  "n": "Engineer",
  "c": "#1F55C4",
  "sub": "Builder, Systems Thinker, Optimizer, Inventor",
  "gift": "Turns ideas into things that actually work.",
  "gap": "Can get lost perfecting the machine and forget the people it is for.",
  "shadow": "The Machinist: treats people like parts.",
  "fear": "Things breaking down. Chaos.",
  "without": "Without the Visionary, builds perfect things nobody needed.",
  "needs": [
   "visionary",
   "healer"
  ]
 },
 "leader": {
  "n": "Leader",
  "c": "#5C86F2",
  "sub": "Commander, Coordinator, Diplomat, Motivator",
  "gift": "Gives direction, makes decisions, and keeps everyone moving together.",
  "gap": "Can take over and stop listening.",
  "shadow": "The Tyrant: controls everything, hears no one.",
  "fear": "Losing direction. A team falling apart.",
  "without": "Without the Sage, confident, fast, and wrong.",
  "needs": [
   "sage",
   "rebel"
  ]
 },
 "striver": {
  "n": "Striver",
  "c": "#B026FF",
  "sub": "Tactician, Speedrunner, Completionist, Puzzle Solver",
  "gift": "Loves a hard problem. Keeps going until it is mastered and done right.",
  "gap": "Nothing is ever good enough. Can chase the score and forget the purpose.",
  "shadow": "The Obsessive: burns out chasing perfect.",
  "fear": "Being mediocre or stuck.",
  "without": "Without the Visionary, masters things that do not matter.",
  "needs": [
   "visionary",
   "explorer"
  ]
 },
 "explorer": {
  "n": "Explorer",
  "c": "#0E9AA0",
  "sub": "Adventurer, Seeker, Pathfinder, Wanderer",
  "gift": "Goes first into the unknown and brings back new options.",
  "gap": "Restless. Tends to leave before the job is finished.",
  "shadow": "The Drifter: always leaving, never committing.",
  "fear": "Being trapped in sameness.",
  "without": "Without the Engineer, discovers everything and finishes nothing.",
  "needs": [
   "engineer",
   "striver"
  ]
 },
 "creator": {
  "n": "Creator",
  "c": "#E0218A",
  "sub": "Artist, Designer, Storyteller, Maker",
  "gift": "Gives the work form, beauty, and a story people care about.",
  "gap": "Takes criticism personally and struggles with deadlines.",
  "shadow": "The Tortured Artist: withdraws, nothing is ever shared.",
  "fear": "Making something ordinary.",
  "without": "Without the Leader, brilliant work that never ships.",
  "needs": [
   "leader",
   "engineer"
  ]
 },
 "sage": {
  "n": "Sage",
  "c": "#5746C9",
  "sub": "Analyst, Philosopher, Researcher, Mentor",
  "gift": "Understands deeply, spots mistakes before they happen, and teaches others.",
  "gap": "Overthinks and is slow to act.",
  "shadow": "The Cynic: detached, critical, above it all.",
  "fear": "Being fooled or wrong.",
  "without": "Without the Warrior, knows the answer and never acts on it.",
  "needs": [
   "warrior",
   "entertainer"
  ]
 },
 "rebel": {
  "n": "Rebel",
  "c": "#FF4500",
  "sub": "Disruptor, Maverick, Firebrand, Nonconformist",
  "gift": "Questions what everyone else accepts and breaks free of what is broken.",
  "gap": "Can oppose out of habit. Tears down without building a replacement.",
  "shadow": "The Destroyer: chaos for its own sake.",
  "fear": "Conforming. Being boxed in.",
  "without": "Without the Warrior, picks fights but builds nothing.",
  "needs": [
   "warrior",
   "engineer"
  ]
 },
 "visionary": {
  "n": "Visionary",
  "c": "#A070F5",
  "sub": "Futurist, Dreamer, Innovator, Catalyst",
  "gift": "Sees what could exist and gets people to believe in it.",
  "gap": "Skips the steps between today and the dream.",
  "shadow": "The False Prophet: sells dreams that can never happen.",
  "fear": "A life without meaning.",
  "without": "Without the Engineer, beautiful dreams that never leave the whiteboard.",
  "needs": [
   "engineer",
   "creator"
  ]
 }
};
export const ORDER = Object.keys(A);

export const Q = [["Think of the last time a group project was going wrong close to the deadline. What did you do first?", 1, [["Took the hardest part myself and pushed through.", "warrior"], ["Got everyone laughing so the energy came back.", "entertainer"], ["Found what was actually broken and fixed it.", "engineer"], ["Reworked it into a simpler version that still looked good.", "creator"]]], ["Think of the last party or event where you knew almost nobody. Where did you end up?", 1, [["In the middle of the room, telling a story.", "entertainer"], ["Next to the one person who looked left out.", "healer"], ["Introducing people to each other and getting something started.", "leader"], ["In a corner, deep in conversation with one person.", "sage"]]], ["The last time someone complained to you about a rule that made no sense, what did you do first?", 1, [["Asked how it was affecting them.", "healer"], ["Went to whoever made the rule and pushed until it changed.", "challenger"], ["Figured out how they could win anyway, inside the rule.", "striver"], ["Asked who made the rule and why anyone still follows it.", "rebel"]]], ["You get a free year and enough money to live on. What do you do with it?", 0, [["Build the thing I have been wanting to make.", "engineer"], ["Gather a team and take on something too big for one person.", "leader"], ["Go somewhere I have never been, with no fixed plan.", "explorer"], ["Develop an idea that could change how people live in twenty years.", "visionary"]]], ["Which compliment would mean the most to you?", 0, [["\"You held us all together.\"", "leader"], ["\"Nobody has ever done it that well.\"", "striver"], ["\"That is beautiful. I have never seen anything like it.\"", "creator"], ["\"You stood up for us when it counted.\"", "challenger"]]], ["The last time you opened a new game or app, what did you do first?", 1, [["Went straight for the hardest level.", "striver"], ["Wandered around to see everything there was.", "explorer"], ["Read how it worked before touching anything.", "sage"], ["Showed it to a friend so we could try it together.", "entertainer"]]], ["Which of these bothers you the most?", 0, [["Doing the same thing every single day.", "explorer"], ["Careless, ugly work.", "creator"], ["Hearing \"that is just how it is done.\"", "rebel"], ["Seeing someone hurt and ignored.", "healer"]]], ["The last time a friend shared a brand new idea with you, what did you do first?", 1, [["Started sketching what it could look like.", "creator"], ["Asked questions to see if it held up.", "sage"], ["Imagined how big it could become.", "visionary"], ["Worked out how to build it.", "engineer"]]], ["Think of the last time a group you were in was about to make a decision you thought was wrong. What did you do?", 1, [["Calmly laid out the facts.", "sage"], ["Said it plainly, even though it made things awkward.", "rebel"], ["Fought for the people who would have been hurt by it.", "challenger"], ["Offered a different plan and got people behind it.", "leader"]]], ["What would you most like to be remembered for?", 0, [["Breaking a rule that needed breaking.", "rebel"], ["Seeing something coming before anyone else did.", "visionary"], ["Making people's lives brighter.", "entertainer"], ["Mastering something almost nobody can do.", "striver"]]], ["The last time a friend's plan failed badly, what did you bring them?", 1, [["A picture of what could come next.", "visionary"], ["A push: get up, we go again tomorrow.", "warrior"], ["Time, a meal, and a listening ear.", "healer"], ["An invitation to go somewhere new and clear their head.", "explorer"]]], ["Think of the last group trip or outing you were on. What role did you fall into?", 1, [["The one who kept us going when people got tired.", "warrior"], ["The one checking that everyone was okay.", "healer"], ["The one who turned it into a goal: reach the top, beat the time.", "striver"], ["The one who suggested the detour.", "explorer"]]], ["How did you spend your last completely free weekend?", 1, [["Reading or learning about something that fascinates me.", "sage"], ["Fixing or building something.", "engineer"], ["Planning a big idea I want to make happen.", "visionary"], ["Making something: drawing, writing, cooking, music.", "creator"]]], ["The last time you worked in a group, what did people come to you for?", 1, [["To talk when they were stressed.", "healer"], ["To deal with someone who was causing trouble.", "challenger"], ["To make it look or sound good.", "creator"], ["To explain something or check that it was right.", "sage"]]], ["The last time you were handed instructions for a task, what did you do?", 1, [["Followed them, then improved the steps that wasted time.", "engineer"], ["Tried to finish faster or better than expected.", "striver"], ["Followed them exactly, step by step.", "warrior"], ["Set them aside and did it my own way.", "rebel"]]], ["Think of the last time you were bored at work or school. What did you do about it?", 1, [["Started organizing something with other people.", "leader"], ["Went looking for something new to learn or try.", "explorer"], ["Questioned why we were doing it this way at all.", "rebel"], ["Daydreamed about a completely different way things could be.", "visionary"]]], ["Think of the last thing you were truly proud of. Why were you proud?", 1, [["It was hard, and I got good at it.", "striver"], ["I made something that was truly mine.", "creator"], ["I saw a possibility others missed, and it turned out right.", "visionary"], ["I stood firm for someone when it was difficult.", "challenger"]]], ["The last time something risky or scary came up, how did you react?", 1, [["Got curious and moved toward it.", "explorer"], ["Stepped back to understand it first.", "sage"], ["Faced it head on.", "warrior"], ["Made light of it so everyone could breathe.", "entertainer"]]], ["Think of the last thing you posted or shared with a group. What was it?", 1, [["Something I made.", "creator"], ["An opinion I knew some people would not like.", "rebel"], ["Something funny.", "entertainer"], ["Encouragement or support for someone.", "healer"]]], ["The last time a friend came to you with a problem, what did you actually do?", 1, [["Helped them understand what was really going on.", "sage"], ["Told them to stand up for themselves, and that I would back them up.", "challenger"], ["Mostly listened.", "healer"], ["Gave them practical steps to fix it.", "engineer"]]], ["The last time you saw something being done badly, what did you do?", 1, [["Said out loud that it was wrong.", "rebel"], ["Stepped in and took on the hard part myself.", "warrior"], ["Quietly fixed it.", "engineer"], ["Got the right people together to sort it out.", "leader"]]], ["Think of the last time you convinced someone of something. How did you do it?", 1, [["Painted a picture of how good it could be.", "visionary"], ["Charmed them and made it fun.", "entertainer"], ["Showed them the plan and their part in it.", "leader"], ["Proved it by doing it myself first.", "striver"]]], ["Think of the last time someone in charge made a call you disagreed with. What did you do?", 1, [["Did it anyway, and did it well. It was their call to make.", "warrior"], ["Told them to their face and pushed until it changed.", "challenger"], ["Did it, but quietly worked out a version that would actually work.", "engineer"], ["Talked to the others and agreed how we would raise it together.", "leader"]]], ["Think of the last long commitment you had, like training, a course, or a tough job. How did you keep going?", 1, [["Showed up every day, even when I did not feel like it.", "warrior"], ["Made sure I was the one setting the pace and calling the shots.", "challenger"], ["Made it fun and found people to do it with.", "entertainer"], ["Kept changing things up so it never got stale.", "explorer"]]]];

// name, example, core roles, support roles
export const QUESTS = [["Build Quest", "Make an app, a tool, or a physical product.", ["visionary", "engineer", "striver"], ["creator", "leader"]], ["Venture Quest", "Start a business or a nonprofit.", ["leader", "engineer", "entertainer"], ["visionary", "sage"]], ["Gathering Quest", "Organize a festival, a meetup, or a neighborhood event.", ["leader", "entertainer", "healer"], ["engineer", "creator"]], ["Cause Quest", "Change something unfair: a campaign, a petition, a local reform.", ["rebel", "leader", "warrior"], ["sage", "challenger"]], ["Story Quest", "Make a film, a book, a podcast, or a game.", ["creator", "visionary", "entertainer"], ["engineer", "leader"]], ["Discovery Quest", "Research a question, investigate a mystery, or learn a new field together.", ["sage", "explorer", "striver"], ["creator", "rebel"]], ["Rescue Quest", "Help in a crisis: a fundraiser, disaster relief, supporting a family in need.", ["healer", "warrior", "engineer"], ["leader", "challenger"]], ["Journey Quest", "An expedition, a group trip, or a shared physical challenge.", ["explorer", "warrior", "challenger"], ["healer", "striver"]], ["Truth Quest", "Investigate and expose something hidden: fact-checking, an audit, investigative reporting.", ["rebel", "challenger", "explorer"], ["sage", "warrior"]], ["Reinvention Quest", "Rethink something outdated: a school program, a tradition, a public space.", ["rebel", "visionary", "creator"], ["engineer"]], ["Teaching Quest", "Run a workshop, mentor a group, or build a course.", ["sage", "creator", "healer"], ["entertainer"]], ["Legacy Quest", "Restore an old building, preserve a craft, or record a community's history.", ["sage", "challenger", "striver"], ["creator", "healer"]]];
