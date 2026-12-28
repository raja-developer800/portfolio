import { CONTACT, PROJECTS, RESUME } from "@/data/portfolio";

const list = (words) =>
  words.length < 2 ? words.join("") : `${words.slice(0, -1).join(", ")} and ${words.at(-1)}`;

/** A short application note, written only from tools and projects that match. */
export function introduction(match) {
  const proof = PROJECTS.map((project) => ({
    ...project,
    uses: match.found.filter((tool) => tool.projects.includes(project.title)).length,
  }))
    .filter((project) => project.link && project.uses)
    .sort((a, b) => b.uses - a.uses)
    .slice(0, 2);
  return [
    "Hello,",
    `I am ${CONTACT.name}, and I would like to apply for this role. I have worked with ${list(match.found.map((tool) => tool.name))}, which your job post asks for.`,
    proof.length && `You can see this in my work:\n${proof.map((project) => `${project.title}: ${project.link}`).join("\n")}`,
    `${RESUME.summary}`,
    `Kind regards,\n${CONTACT.name}\n${[CONTACT.email, CONTACT.phone].filter(Boolean).join(", ")}`,
  ]
    .filter(Boolean)
    .join("\n\n");
}
