// Everything here is already published on connorlove.com, room.connorlove.com,
// Substack, GitHub, or the résumé in the room.

export const reasons = [
  {
    title: "You get the files.",
    text: "Components arrive as source files in your project, not as a package you have to work around.",
  },
  {
    title: "You can change them.",
    text: "Inspect, edit, rename, test, or remove anything. Once copied, it is your application code.",
  },
  {
    title: "You make the final call.",
    text: "A library does not replace product decisions, and a copied component does not make every finished screen accessible by default.",
  },
]

export const deliveries = [
  {
    title: "Copied into your project",
    text: "A command-line tool adds the source files. From then on they are your application code.",
    command: "npx honestui@latest add button",
    links: [
      { label: "Components", href: "/docs/component-guide" },
      { label: "Product blocks", href: "/docs/product" },
      { label: "AI components", href: "/docs/ai" },
      { label: "Marketing sections", href: "/docs/marketing" },
      { label: "Animations", href: "/docs/animated" },
    ],
  },
  {
    title: "Imported from the package",
    text: "Collections with a maintained runtime or a large generated catalog stay in the npm package.",
    command: "npm install honestui",
    links: [
      { label: "Charts", href: "/docs/charts" },
      { label: "Icons", href: "/docs/icons" },
      { label: "Logos", href: "/docs/icons/logos" },
      { label: "Vectors", href: "/docs/icons/vectors" },
      { label: "Shaders", href: "/docs/shaders" },
    ],
  },
]

export const works = [
  {
    name: "Handwork",
    text: "An AI coding agent for the terminal and the desktop. Its runtime and terminal interface are written in Zig, and it works with cloud models or local ones.",
    href: "https://handwork.sh",
    image: "/about/handwork.webp",
    alt: "The Handwork site: “The coding agent that does the handwork,” over a blue field of characters.",
  },
  {
    name: "Swipz",
    text: "An app that shows you one restaurant at a time. Co-founded with two partners. Connor leads the technology: the iOS app, the web app, the backend, and the catalog.",
    href: "https://getswipz.com",
    image: "/about/swipz.webp",
    alt: "The Swipz site: “Still deciding? Your night together is getting shorter,” beside a phone showing a restaurant.",
  },
]

export const books: [title: string, author: string][] = [
  ["Steve Jobs", "Walter Isaacson"],
  ["The Design of Everyday Things", "Don Norman"],
  ["Don’t Make Me Think", "Steve Krug"],
  ["The Pragmatic Programmer", "David Thomas and Andrew Hunt"],
  ["Refactoring", "Martin Fowler"],
  ["Designing Web Interfaces", "Bill Scott and Theresa Neil"],
  ["Eloquent JavaScript", "Marijn Haverbeke"],
  ["JavaScript: The Definitive Guide", "David Flanagan"],
  ["Thinking with Type", "Ellen Lupton"],
  ["Designing Interfaces", "Jenifer Tidwell"],
  ["The Elements of Typographic Style", "Robert Bringhurst"],
  ["A Pattern Language", "Christopher Alexander"],
  ["The Timeless Way of Building", "Christopher Alexander"],
  ["The Architecture of Happiness", "Alain de Botton"],
  ["Ways of Seeing", "John Berger"],
  ["Interaction of Color", "Josef Albers"],
  ["The Elements of Color", "Johannes Itten"],
  ["Grid Systems in Graphic Design", "Josef Müller-Brockmann"],
  ["The Visual Display of Quantitative Information", "Edward Tufte"],
  ["Envisioning Information", "Edward Tufte"],
  ["Beautiful Evidence", "Edward Tufte"],
  ["Universal Principles of Design", "William Lidwell, Kritina Holden, and Jill Butler"],
  ["About Face", "Alan Cooper and others"],
  ["The Humane Interface", "Jef Raskin"],
  ["Designing for Emotion", "Aarron Walter"],
  ["Just Enough Research", "Erika Hall"],
  ["Articulating Design Decisions", "Tom Greever"],
  ["Creative Selection", "Ken Kocienda"],
  ["Shape Up", "Ryan Singer"],
  ["Rework", "Jason Fried and David Heinemeier Hansson"],
  ["Deep Work", "Cal Newport"],
  ["A Philosophy of Software Design", "John Ousterhout"],
  ["Working Effectively with Legacy Code", "Michael Feathers"],
  ["Code Complete", "Steve McConnell"],
  ["The Mythical Man-Month", "Frederick P. Brooks Jr."],
  ["Structure and Interpretation of Computer Programs", "Harold Abelson and Gerald Jay Sussman"],
  ["Grokking Algorithms", "Aditya Bhargava"],
  ["You Don’t Know JS Yet", "Kyle Simpson"],
  ["CSS Secrets", "Lea Verou"],
  ["HTML & CSS", "Jon Duckett"],
  ["Responsive Web Design", "Ethan Marcotte"],
  ["The Nature of Code", "Daniel Shiffman"],
  ["The Creative Act", "Rick Rubin"],
  ["Steal Like an Artist", "Austin Kleon"],
  ["The War of Art", "Steven Pressfield"],
  ["On Writing", "Stephen King"],
  ["Bird by Bird", "Anne Lamott"],
  ["The Little Prince", "Antoine de Saint-Exupéry"],
]

export const path = [
  {
    when: "2023",
    what: "Freelance",
    text: "Started building websites for local organizations and small businesses.",
  },
  {
    when: "2025",
    what: "Ohio State",
    text: "Majoring in computer science and engineering, in Columbus. Graduating in 2028.",
  },
  {
    when: "2026",
    what: "Swipz",
    text: "Co-founded with two partners. Connor leads the technology.",
  },
  {
    when: "July 2026",
    what: "Honest UI",
    text: "First published as an open-source library, with a command-line tool and an npm package.",
  },
  {
    when: "September 2026",
    what: "The room",
    text: "A portfolio built in Three.js that you can walk into, with a computer that works.",
  },
  {
    when: "September 2026",
    what: "Handwork",
    text: "An AI coding agent in Zig. First published on npm, and now a desktop app too.",
  },
  {
    when: "November 2026",
    what: "Substack",
    text: "Started writing about building software, and finding a place, alongside AI.",
  },
  {
    when: "November 2026",
    what: "The App Store",
    text: "Swipz came out for iPhone, in an early pilot.",
  },
]

export const articles = [
  {
    title: "A letter to the people building AI",
    text: "From the generation you’re running the experiment on.",
    date: "2026-11-19",
    href: "https://loveconnor.substack.com/p/a-letter-to-the-people-building-ai",
  },
  {
    title: "I was in high school when ChatGPT came out",
    text: "When I cheated with AI, nobody noticed. When I didn’t, nobody believed me.",
    date: "2026-11-12",
    href: "https://loveconnor.substack.com/p/i-was-in-high-school-when-chatgpt",
  },
  {
    title: "I’m studying for a job AI is learning to do",
    text: "My thoughts on frontier AI, the software engineering job market, and graduating with a computer science degree in 2028.",
    date: "2026-11-06",
    href: "https://loveconnor.substack.com/p/im-studying-for-a-job-ai-is-learning",
  },
]

export const profiles = [
  { label: "connorlove.com", href: "https://www.connorlove.com" },
  { label: "Book a call", href: "https://cal.com/loveconnor" },
  { label: "LinkedIn", href: "https://www.linkedin.com/in/loveconnor" },
  { label: "Substack", href: "https://substack.com/@loveconnor" },
  { label: "GitHub", href: "https://github.com/loveconnor" },
  { label: "X", href: "https://x.com/connorlove_dev" },
  { label: "Instagram", href: "https://www.instagram.com/connorlove__/" },
]
