import SectionHeading from "@/components/SectionHeading";
import SkillIcon from "@/components/SkillIcon";
import RequestWave from "@/components/three/RequestWave";
import { GROUP_TONE, SKILLS, SKILL_GROUPS } from "@/data/portfolio";

export default function Skills() {
  return (
    <section id="skills" className="overflow-hidden py-20 md:py-28">
      <div className="mx-auto max-w-7xl px-6 lg:px-12">
        <SectionHeading title="What happens after a click">
          Choose an action and follow the wave. Each stop shows the job done there and the tools I
          use for it. These are example flows.
        </SectionHeading>
        <RequestWave />

        <div className="mt-16 grid items-start gap-5 md:grid-cols-2">
          {SKILL_GROUPS.map((group) => (
            <div
              key={group}
              data-tone={GROUP_TONE[group]}
              className="rounded-3xl bg-card/85 p-6 sm:p-8"
            >
              <h3 className="text-xl font-semibold text-tone">{group}</h3>
              <ul className="mt-5 space-y-5">
                {SKILLS.filter((skill) => skill.group === group).map((skill) => (
                  <li key={skill.id} className="flex gap-4">
                    <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-tone text-background">
                      <SkillIcon id={skill.id} size={22} />
                    </span>
                    <div>
                      <p className="font-semibold text-foreground">{skill.name}</p>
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
