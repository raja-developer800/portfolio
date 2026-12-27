import SectionHeading from "@/components/SectionHeading";
import SkillIcon from "@/components/SkillIcon";
import RequestWave from "@/components/three/RequestWave";
import { SKILLS, SKILL_GROUPS } from "@/data/portfolio";

export default function Skills() {
  return (
    <section id="skills" className="overflow-hidden border-t border-border py-20">
      <div className="mx-auto max-w-7xl px-6 lg:px-12">
        <SectionHeading title="What happens after a click">
          Choose an action and follow the wave. Each stop shows the job done there and the tools I
          use for it. These are example flows.
        </SectionHeading>
        <RequestWave />

        <div className="mt-16 grid gap-x-12 gap-y-12 md:grid-cols-2">
          {SKILL_GROUPS.map((group) => (
            <div key={group}>
              <h3 className="border-b border-border pb-3 text-lg font-semibold text-foreground">
                {group}
              </h3>
              <ul>
                {SKILLS.filter((skill) => skill.group === group).map((skill) => (
                  <li key={skill.id} className="flex gap-4 border-b border-border py-4 last:border-0">
                    <span className={`mt-0.5 ${group === "AI tools" ? "text-ai" : "text-foreground"}`}>
                      <SkillIcon id={skill.id} size={22} />
                    </span>
                    <div>
                      <p className="font-medium text-foreground">{skill.name}</p>
                      <p className="mt-0.5 text-sm leading-relaxed text-muted-foreground">
                        {skill.use}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
