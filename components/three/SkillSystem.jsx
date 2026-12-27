"use client";

import { useEffect, useMemo, useState } from "react";
import { GROUP_TONE, PROJECTS, SKILLS, SKILL_BY_ID } from "@/data/portfolio";
import ChoiceButton from "@/components/ChoiceButton";
import SkillIcon from "@/components/SkillIcon";
import { useScene } from "./useScene";

const loadScene = () => import("./skillScene");

export default function SkillSystem() {
  const [projectId, setProjectId] = useState(PROJECTS[0].id);
  const [skillId, setSkillId] = useState(null);
  const [touched, setTouched] = useState(false);

  const project = PROJECTS.find((item) => item.id === projectId);
  const skill = skillId ? SKILL_BY_ID[skillId] : null;
  const tone = skill ? GROUP_TONE[skill.group] : project.tone;

  const state = useMemo(
    () => ({ path: skillId ? [skillId] : project.stack, tone }),
    [skillId, project, tone],
  );
  const hostRef = useScene(loadScene, state);

  // Walk through the projects until the visitor takes over.
  useEffect(() => {
    if (touched || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = setInterval(() => {
      setProjectId((current) => {
        const index = PROJECTS.findIndex((item) => item.id === current);
        return PROJECTS[(index + 1) % PROJECTS.length].id;
      });
    }, 7000);
    return () => clearInterval(timer);
  }, [touched]);

  const showProject = (id) => {
    setTouched(true);
    setSkillId(null);
    setProjectId(id);
  };

  const usedIn = skill && PROJECTS.filter((item) => item.stack.includes(skill.id));

  return (
    <div>
      <div
        ref={hostRef}
        role="group"
        aria-label="My skills as a solar system. Choose a skill to see what I use it for."
        className="scene h-[23rem] sm:h-[33rem]"
      >
        {SKILLS.map((item) => {
          const order = state.path.indexOf(item.id);
          const on = order !== -1;
          return (
            <button
              key={item.id}
              type="button"
              data-node={item.id}
              data-on={on}
              data-tone={GROUP_TONE[item.group]}
              aria-pressed={skillId === item.id}
              aria-label={item.name}
              onClick={() => {
                setTouched(true);
                setSkillId(skillId === item.id ? null : item.id);
              }}
              className="node"
              style={{
                transition: "color .3s, border-color .3s, box-shadow .3s",
                transitionDelay: on ? `${order * 350}ms` : "0ms",
              }}
            >
              <SkillIcon id={item.id} />
              <span className="node-label node-label-optional">{item.name}</span>
            </button>
          );
        })}
      </div>

      <div data-tone={tone} className="mt-2 min-h-36 sm:min-h-28">
        {skill ? (
          <>
            <p className="text-lg font-semibold text-tone">{skill.name}</p>
            <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
              {skill.use}
              {usedIn.length > 0 && ` Used in ${usedIn.map((item) => item.title).join(", ")}.`}
            </p>
          </>
        ) : (
          <>
            <p className="text-lg font-semibold text-tone">{project.title}</p>
            <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
              {project.stack.map((id) => SKILL_BY_ID[id].name).join(" → ")}
            </p>
            <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
              {project.description}
            </p>
          </>
        )}
      </div>

      <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label="Show how a project connects">
        {PROJECTS.map((item) => (
          <ChoiceButton
            key={item.id}
            tone={item.tone}
            selected={!skillId && projectId === item.id}
            onClick={() => showProject(item.id)}
          >
            {item.title}
          </ChoiceButton>
        ))}
      </div>
    </div>
  );
}
