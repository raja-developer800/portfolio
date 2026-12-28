// Single source of truth for hero skills — used by BOTH the bottom
// marquee (HomeSection) and the planet labels in the Three.js solar system
// (ThreeHero), so a skill never appears twice in the hero.
// lat/lon = legacy globe position (degrees), kept for reference.
// mobile = also show this label on small screens (subset, avoids clutter).
export const SKILLS = [
  { name: "Next.js", info: "Web Applications", lat: 30, lon: 0, mobile: true },
  { name: "React", info: "UI Development", lat: -22, lon: 45, mobile: true },
  { name: "Node.js", info: "Backend Development", lat: 42, lon: 90, mobile: true },
  { name: "Express.js", info: "API Development", lat: -38, lon: 135 },
  { name: "MongoDB", info: "NoSQL Database", lat: 16, lon: 180, mobile: true },
  { name: "MySQL", info: "SQL Database", lat: -14, lon: 225 },
  { name: "Tailwind CSS", info: "Interface Styling", lat: 48, lon: 270 },
  { name: "Three.js", info: "3D Experiences", lat: -48, lon: 315, mobile: true },
  { name: "GitHub", info: "Version Control", lat: 8, lon: 24, mobile: true },
  { name: "Vercel", info: "Deployment", lat: -32, lon: 68, mobile: true },
  { name: "Render", info: "Cloud Hosting", lat: 36, lon: 112 },
  { name: "Hostinger", info: "Web Hosting", lat: -8, lon: 158 },
  { name: "Claude", info: "AI Assistant", lat: 24, lon: 202, mobile: true },
  { name: "Antigravity", info: "AI Coding IDE", lat: -42, lon: 248 },
  { name: "Codex", info: "AI Coding Agent", lat: 12, lon: 292 },
  { name: "AI", info: "AI Integrations", lat: -26, lon: 338 },
];
