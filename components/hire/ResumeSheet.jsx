import { CONTACT, PROJECTS, RESUME, SKILLS, SKILL_BY_ID, SKILL_GROUPS } from "@/data/portfolio";

const plain = (url) => url.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");

function Part({ title, children }) {
  return (
    <section className="mt-4">
      <h2 className="border-b border-neutral-300 pb-1 text-[15px] font-bold">{title}</h2>
      <div className="mt-2 space-y-2">{children}</div>
    </section>
  );
}

/** The resume on one A4 page. It is built from the same data as the website. */
export default function ResumeSheet({ className = "" }) {
  return (
    <div className={`w-[718px] bg-white font-sans text-[12px] leading-[1.45] text-neutral-900 ${className}`}>
      <p className="text-[28px] leading-tight font-bold">{CONTACT.name}</p>
      <p className="text-[15px]">{RESUME.role}</p>
      <p className="mt-1 text-neutral-600">
        {[CONTACT.email, CONTACT.phone, CONTACT.location].filter(Boolean).join("  |  ")}
        <br />
        {plain(CONTACT.github)}{"  |  "}{plain(CONTACT.linkedin)}
      </p>
      <p className="mt-3">{RESUME.summary}</p>

      {RESUME.sections.map((section) => (
        <Part key={section.title} title={section.title}>
          {section.items.map((item) => (
            <div key={item.title}>
              <p className="flex justify-between gap-4">
                <span>
                  <b>{item.title}</b>
                  {item.place && `, ${item.place}`}
                </span>
                <span className="shrink-0 text-neutral-600">{item.period}</span>
              </p>
              {item.points && (
                <ul className="mt-0.5 list-disc pl-4">
                  {item.points.map((point) => (
                    <li key={point}>{point}</li>
                  ))}
                </ul>
              )}
            </div>
          ))}
        </Part>
      ))}

      <Part title="Projects">
        {PROJECTS.filter((project) => !project.sample).map((project) => (
          <div key={project.id}>
            <p>
              <b>{project.title}</b>, {project.kind}
              {project.link && <span className="text-neutral-600"> ({plain(project.link)})</span>}
            </p>
            <p>
              {project.points.join("; ")}.{" "}
              <span className="text-neutral-600">
                {project.stack.map((id) => SKILL_BY_ID[id].name).join(", ")}
              </span>
            </p>
          </div>
        ))}
      </Part>

      <Part title="Skills">
        {SKILL_GROUPS.map((group) => (
          <p key={group} className="mt-0!">
            <b>{group}:</b>{" "}
            {SKILLS.filter((skill) => skill.group === group).map((skill) => skill.name).join(", ")}
          </p>
        ))}
      </Part>
      {CONTACT.languages && <p className="mt-3"><b>Languages:</b> {CONTACT.languages}</p>}
    </div>
  );
}
