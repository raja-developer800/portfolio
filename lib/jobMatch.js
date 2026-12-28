import { PROJECTS, SKILLS } from "@/data/portfolio";

// Tools a job post may name. `by` lists the skills on this page that cover it.
// A tool with no matching skill is reported as not listed, never hidden.
const TOOLS = [
  ["React", /\breact(\.?js)?\b(?![\s-]*native|\s+(to|quickly|fast|well)\b)|\bMERN\b/i, ["react"]],
  ["Next.js", /\bnext\.?js\b/i, ["next"]],
  ["React Native", /\breact[\s-]*native\b|\bexpo\b/i, ["expo"]],
  ["JavaScript", /\bjavascript\b|\bES6\b/i, ["js", "react", "node"]],
  ["TypeScript", /\btypescript\b/i, ["typescript"]],
  ["HTML", /\bhtml5?\b/i, ["html", "react"]],
  ["CSS", /\bcss3?\b/i, ["css", "tailwind"]],
  ["Tailwind CSS", /\btailwind\b/i, ["tailwind"]],
  ["Bootstrap", /\bbootstrap\b/i, ["bootstrap"]],
  ["Responsive design", /\bresponsive\b|\bmobile[\s-]first\b/i, ["responsive", "tailwind"]],
  ["Vite", /\bvite\b/i, ["vite"]],
  ["Three.js", /\bthree\.?js\b|\bwebgl\b/i, ["three"]],
  ["Angular", /\bangular(js)?\b/i, ["angular"]],
  ["Vue", /\bvue(\.?js)?\b/i, ["vue"]],
  ["Redux", /\bredux\b/i, ["redux"]],
  ["Node.js", /\bnode(\.?js)?\b|\bME[RA]N\b/i, ["node"]],
  ["Express.js", /\bexpress\.?js\b|\bME[RA]N\b/i, ["express"]],
  ["REST APIs", /\brest(ful)?[\s-]*apis?\b|\brestful\b/i, ["rest", "express"]],
  ["GraphQL", /\bgraphql\b/i, ["graphql"]],
  ["Socket.IO", /\bsocket\.?io\b|\bwebsockets?\b/i, ["socket"]],
  ["JWT", /\bjwt\b/i, ["jwt"]],
  ["Java", /\bjava\b/i, ["java"]],
  ["Spring Boot", /\bspring[\s-]*boot\b/i, ["spring"]],
  ["Python", /\bpython\b/i, ["python"]],
  ["Django", /\bdjango\b/i, ["django"]],
  ["PHP", /\bphp\b/i, ["php"]],
  ["Laravel", /\blaravel\b/i, ["laravel"]],
  [".NET", /\.net\b|\bc#/i, ["dotnet"]],
  ["MySQL", /\bmysql\b/i, ["mysql"]],
  ["SQL", /\bsql\b/i, ["sql", "mysql"]],
  ["PostgreSQL", /\bpostgres(ql)?\b/i, ["postgres"]],
  ["MongoDB", /\bmongo(db)?\b|\bME[RA]N\b/i, ["mongodb"]],
  ["Redis", /\bredis\b/i, ["redis"]],
  ["Firebase", /\bfirebase\b/i, ["firebase"]],
  ["WordPress", /\bwordpress\b/i, ["wordpress"]],
  ["Elementor", /\belementor\b/i, ["elementor"]],
  ["WooCommerce", /\bwoocommerce\b/i, ["woocommerce"]],
  ["Shopify", /\bshopify\b/i, ["shopify"]],
  ["SEO", /\bseo\b/i, ["seo"]],
  ["Git", /\bgit(hub|lab)?\b/i, ["git", "github"]],
  ["Postman", /\bpostman\b/i, ["postman"]],
  ["Figma", /\bfigma\b/i, ["figma"]],
  ["Docker", /\bdocker\b/i, ["docker"]],
  ["Kubernetes", /\bkubernetes\b|\bk8s\b/i, ["kubernetes"]],
  ["AWS", /\baws\b|\bamazon web services\b/i, ["aws"]],
  ["Azure", /\bazure\b/i, ["azure"]],
  ["Vercel", /\bvercel\b/i, ["vercel"]],
  ["cPanel", /\bcpanel\b|\bhostinger\b/i, ["cpanel", "hosting", "hostinger"]],
  ["Agile", /\bagile\b|\bscrum\b/i, ["agile"]],
  ["AI coding tools", /\bclaude\b|\bcopilot\b|\bcodex\b|\bAI[\s-]+(coding|tools?|assisted)\b/i, ["claude", "codex", "copilot"]],
];

const LISTED = new Set(SKILLS.map((skill) => skill.id));

/** Compares a job post with the skills and projects on this page. */
export function matchJob(text) {
  const named = TOOLS.filter(([, pattern]) => pattern.test(text));
  const found = [];
  const missing = [];
  for (const [name, , by] of named) {
    const skills = by.filter((id) => LISTED.has(id));
    if (!skills.length) missing.push(name);
    else {
      const projects = PROJECTS.filter((project) => project.stack.some((id) => skills.includes(id)));
      found.push({ name, projects: projects.map((project) => project.title) });
    }
  }
  return { found, missing };
}
