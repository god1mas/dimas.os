export const missionsEn: Record<string, { title: string; description: string; achievement: string }> = {
  kenalan: { title: 'Meet Dimas', description: 'Open Dimas’s profile or dialogue.', achievement: 'New Friend' },
  proyek: { title: 'Find three projects', description: 'Open three different project details.', achievement: 'Project Curator' },
  ruang: { title: 'Explore the Developer Room', description: 'Interact with five different objects.', achievement: 'Room Explorer' },
  dunia: { title: 'Explore three worlds', description: 'Visit all three locations.', achievement: 'World Explorer' },
  terminal: { title: 'First command', description: 'Run a valid help command.', achievement: 'Terminal Operator' },
  rahasia: { title: 'Find a surprise', description: 'Discover one secret.', achievement: 'Secret Detective' },
  game: { title: 'Take a game break', description: 'Complete one mini-game session.', achievement: 'Retro Player' },
};

export const dialoguesEn: Record<string, { text: string; choices: string[] }> = {
  root: { text: 'Hello! Welcome to my little world. What would you like to know?', choices: ['About me', 'My projects', 'My journey', 'My hobbies', 'See you later'] },
  about: { text: 'I am Dimas Abdus Syukur, an Informatics Engineering student at Universitas Negeri Surabaya. I come from Bawean Island.', choices: ['Open profile', 'Back'] },
  projects: { text: 'This computer holds my web, mobile, IoT, machine learning, and data projects.', choices: ['Open projects', 'Back'] },
  journey: { text: 'My journey connects Bawean, university, and software development.', choices: ['Open map', 'Back'] },
  hobby: { text: 'Besides coding, I also enjoy working out at the gym.', choices: ['See exercise animation', 'Back'] },
  'bawean-boat': { text: 'This boat symbolizes a journey from the island toward a wider world.', choices: ['Keep exploring', 'World map'] },
  'bawean-home': { text: 'Bawean Island is where I come from. This room is fictional pixel art, not my actual home.', choices: ['View journey', 'Close'] },
  'bawean-sign': { text: 'You are on the Bawean Coast, one of the DIMAS.OS adventure locations.', choices: ['Open map', 'Close'] },
  'bawean-bench': { text: 'Take a moment to rest. Not every journey needs to be rushed.', choices: ['Continue'] },
  'unesa-campus': { text: 'I study Informatics Engineering at Universitas Negeri Surabaya. This building is an illustration, not a specific real building.', choices: ['View education', 'Close'] },
  'unesa-board': { text: 'I have also been a Basic Programming and Data Structures laboratory teaching assistant.', choices: ['View experience', 'Close'] },
  'unesa-bench': { text: 'Learning is not only about code; it is also about understanding how to solve problems.', choices: ['Open skills', 'Close'] },
};

export const terminalEn: Record<string, { name: string; description: string }> = {
  'print:help': { name: 'help', description: 'List commands' }, 'app:about': { name: 'profile', description: 'Open About Me' },
  'app:projects': { name: 'projects', description: 'Open My Projects' }, 'app:skills': { name: 'skills', description: 'Open Skills' },
  'app:journey': { name: 'journey', description: 'Open Journey' }, 'app:contact': { name: 'contact', description: 'Open Contact' },
  'app:cv': { name: 'cv', description: 'Open CV / Resume' }, 'print:github': { name: 'github', description: 'Show public GitHub link' },
  'app:world-map': { name: 'map', description: 'Open World Map' }, 'app:missions': { name: 'missions', description: 'Open Missions' },
  'event:secret:found': { name: 'secret', description: 'Find a secret message' }, 'clear': { name: 'clear', description: 'Clear history' },
  'close': { name: 'exit', description: 'Close terminal' },
};
