import { helpdesk as helpdeskPage } from "./screens.js"; // embedded, see data/screens.js
import { hillsite as hillsitePage } from "./screens.js"; // embedded, see data/screens.js
import { nextshow as nextshowPage } from "./screens.js"; // embedded, see data/screens.js
import { nextshow_app as nextshowAppPage } from "./screens.js"; // embedded, see data/screens.js
import { streamside as streamsidePage } from "./screens.js"; // embedded, see data/screens.js

// Everything the page says about skills, projects and working style lives here.
// Edit this file and the 3D scenes, the cards and the skill list all follow.

export const CONTACT = {
  name: "Kali Raja",
  email: "rockraja91338@gmail.com",
  github: "https://github.com/devilra",
  linkedin: "https://www.linkedin.com/in/kali-raja-731653312",
};

export const FACTS = [
  { term: "Experience", detail: "1+ years, 10+ projects" },
  { term: "Training", detail: "NxtWave Intensive 3.0, full-stack MERN, 2024 to 2025" },
  { term: "Education", detail: "Diploma in ECE, Sankar Institute of Polytechnic, Tirunelveli" },
];

// The printed resume. Projects and skills are added from the lists below.
export const RESUME = {
  role: "Full-stack developer",
  summary:
    "I build websites and web apps with React, Next.js, Node.js and SQL. I write code by hand, use AI tools where they help, and review everything before it goes live.",
  sections: [
    {
      title: "Experience and education",
      items: FACTS.map(({ term, detail }) => ({ title: term, place: detail })),
    },
  ],
};

// The example a visitor can load into the job match.
export const SAMPLE_JOB =
  "Full-stack developer. You build responsive pages with React, Next.js and TypeScript, write REST APIs in Node.js, work with MySQL or MongoDB, and use Git every day. Docker is a plus.";

// ring: 0 = inner orbit, 2 = outer orbit in the hero solar system
export const SKILLS = [
  { id: "react", name: "React", group: "Frontend", ring: 0, use: "Builds the screens people click and type in." },
  { id: "next", name: "Next.js", group: "Frontend", ring: 0, use: "Pages, routing and server rendering, so sites load fast and show up on Google." },
  { id: "vite", name: "Vite", group: "Frontend", ring: 0, use: "Runs and bundles React apps that do not need a Next.js server." },
  { id: "tailwind", name: "Tailwind CSS", group: "Frontend", ring: 0, use: "Layout, dark mode and phone sizes, written next to the markup." },
  { id: "expo", name: "Expo", group: "Frontend", ring: 0, use: "React Native apps for Android and iPhone from one codebase." },
  { id: "three", name: "Three.js", group: "Frontend", ring: 0, use: "3D that explains something, like the system you are looking at." },
  { id: "node", name: "Node.js", group: "Server & data", ring: 1, use: "Runs the server side in the same language as the screens." },
  { id: "express", name: "Express.js", group: "Server & data", ring: 1, use: "The API: login, permissions and business rules." },
  { id: "socket", name: "Socket.IO", group: "Server & data", ring: 1, use: "Pushes changes to every open screen without a refresh." },
  { id: "mysql", name: "MySQL", group: "Server & data", ring: 1, use: "Orders, tickets and bookings that must stay consistent. I use it with Sequelize." },
  { id: "mongodb", name: "MongoDB", group: "Server & data", ring: 1, use: "Flexible records such as product catalogues." },
  { id: "claude", name: "Claude", group: "AI tools", ring: 2, use: "Drafts code, reviews it and speeds up repeat work. I check what goes in." },
  { id: "codex", name: "Codex", group: "AI tools", ring: 2, use: "A second coding agent for contained tasks." },
  { id: "antigravity", name: "Antigravity", group: "AI tools", ring: 2, use: "An AI editor for trying an idea quickly." },
  { id: "github", name: "GitHub", group: "Hosting & delivery", ring: 2, use: "Every change is saved, reviewed and reversible." },
  { id: "vercel", name: "Vercel", group: "Hosting & delivery", ring: 2, use: "Hosts Next.js sites and gives each branch its own preview link." },
  { id: "hostinger", name: "Hostinger", group: "Hosting & delivery", ring: 2, use: "Hosting for full-stack client sites." },
  { id: "cpanel", name: "cPanel", group: "Hosting & delivery", ring: 2, use: "Domains, databases and files on shared hosting." },
];

export const SKILL_BY_ID = Object.fromEntries(SKILLS.map((s) => [s.id, s]));
export const SKILL_GROUPS = [...new Set(SKILLS.map((s) => s.group))];

// stack: the order a request travels through the project. The beams follow it.
// image: a tall capture of the home page, from data/screens. It scrolls on the device.
// shape: "screen" (laptop) or "phone".
export const PROJECTS = [
  {
    id: "streamside",
    title: "Stream Side",
    kind: "Campsite booking",
    description:
      "A Yelagiri campsite where guests book tent stays, treks and stargazing nights. The team runs bookings, pricing and the shop from one dashboard.",
    points: ["Booking calendar and date locks", "Shop, coupons and estimates", "3D scenes on the home page"],
    stack: ["three", "next", "express", "socket", "mysql"],
    link: "https://streamside.in",
    linkText: "streamside.in",
    image: streamsidePage,
    shape: "screen",
  },
  {
    id: "nextshow",
    title: "NextShow",
    kind: "Movies and OTT",
    description:
      "Release dates, box office and news for films in six languages. I build it with a team, use AI tools and review the result.",
    points: ["Movie, news and star pages", "Trending and streaming charts", "Google sign-in and alerts"],
    stack: ["claude", "react", "vite", "express", "mysql", "hostinger"],
    link: "https://nextshow.in",
    linkText: "nextshow.in",
    image: nextshowPage,
    shape: "screen",
  },
  {
    id: "nextshow-app",
    title: "NextShow App",
    kind: "Mobile app",
    description:
      "NextShow as a phone app: trailers, news and streaming dates in tabs made for the thumb. It shares its data with the website.",
    points: ["Android and iPhone from one codebase", "Trailers and news", "Search and following"],
    stack: ["claude", "expo", "express", "mysql"],
    image: nextshowAppPage,
    shape: "phone",
  },
  {
    id: "hillsite",
    title: "Hillsite",
    kind: "Property site",
    description:
      "Plots in the Yelagiri Hills, shown by size and type. Buyers send an enquiry, and the owner manages projects and leads after login.",
    points: ["Projects grouped by category", "Leads saved for follow-up", "WhatsApp chat button"],
    stack: ["react", "vite", "tailwind", "express", "mysql", "cpanel"],
    link: "https://hillsite.in",
    linkText: "hillsite.in",
    image: hillsitePage,
    shape: "screen",
  },
  {
    id: "helpdesk",
    title: "Help Desk",
    kind: "Support platform",
    description:
      "Ticketing for several organisations at once. Customers raise tickets in their own portal, and staff see them live in the dashboard.",
    points: ["Organisations, roles and permissions", "Ticket rules and saved replies", "Live updates"],
    stack: ["tailwind", "next", "node", "socket", "mysql"],
    image: helpdeskPage,
    imageNote: "The picture shows sample data.",
    shape: "screen",
  },
];

// About: six steps that spiral from the idea to a live site.
export const WORK_STEPS = [
  {
    id: "plan",
    name: "Plan",
    hand: "I talk with you, write down the pages and decide what the first version must do.",
    ai: "AI turns my notes into a task list and points out cases I may have missed.",
    result: "A short list of pages and features",
  },
  {
    id: "design",
    name: "Design",
    hand: "I sketch the layout and set the colours, type and phone view.",
    ai: "AI gives me a few layout directions fast. I pick one and rework it.",
    result: "A screen you can react to",
  },
  {
    id: "build",
    name: "Screens",
    hand: "I write the components in React or Next.js and connect real data.",
    ai: "AI drafts the repeat parts, such as forms and tables. I read each one before it stays.",
    result: "Working pages on every screen size",
  },
  {
    id: "api",
    name: "API & data",
    hand: "I design the tables, the login and the rules for who can do what.",
    ai: "AI helps with queries and validation. Permissions and data design stay with me.",
    result: "Safe, connected data",
  },
  {
    id: "test",
    name: "Test",
    hand: "I click through it as a user would, on a phone and on a computer.",
    ai: "AI looks for bugs and unusual inputs. I confirm each one and fix it.",
    result: "Fewer surprises after launch",
  },
  {
    id: "launch",
    name: "Launch",
    hand: "I set up the domain, hosting and database, then watch the first days.",
    ai: "AI helps me read logs and find the cause when something breaks.",
    result: "Your site, live",
  },
];

// Contact: the stations a visitor can choose. phrase goes into their email.
export const NEEDS = [
  { id: "website", name: "Website", phrase: "a website" },
  { id: "shop", name: "Online shop", phrase: "an online shop" },
  { id: "booking", name: "Booking", phrase: "a booking system" },
  { id: "dashboard", name: "Dashboard", phrase: "an admin dashboard" },
  { id: "app", name: "Mobile app", phrase: "a mobile app" },
  { id: "ai", name: "AI help", phrase: "AI help inside it" },
];

// Skills: what happens behind one click. A stop without text is skipped.
export const STOPS = [
  { id: "screen", name: "Screen", tech: "React, Next.js" },
  { id: "api", name: "API", tech: "Node.js, Express" },
  { id: "ai", name: "AI", tech: "Claude" },
  { id: "data", name: "Database", tech: "MySQL, MongoDB" },
  { id: "live", name: "Live update", tech: "Socket.IO" },
];

export const FLOWS = [
  {
    id: "order",
    name: "Place an order",
    stops: {
      screen: "The customer presses Pay. The button locks so the order cannot be sent twice.",
      api: "The server checks the login, the price and the stock. It never trusts the price sent by the browser.",
      data: "The order and the new stock count are saved together, or not at all.",
      live: "The shop dashboard shows the order at once, without a refresh.",
    },
  },
  {
    id: "ticket",
    name: "Get help with AI",
    stops: {
      screen: "A customer describes the problem in their own words.",
      api: "The server checks who is asking and removes private details.",
      ai: "AI suggests a category and a first reply. A person approves it before it is sent.",
      data: "The ticket, the suggestion and the final reply are all saved.",
      live: "The support team sees the ticket appear, already sorted.",
    },
  },
  {
    id: "page",
    name: "Open a page",
    stops: {
      screen: "The visitor opens a link. The layout shows straight away.",
      api: "The server works out which content this page needs.",
      data: "Only the needed rows are read, so the page stays fast.",
    },
  },
];
