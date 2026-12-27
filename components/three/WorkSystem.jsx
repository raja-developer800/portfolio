"use client";

import { useMemo, useState } from "react";
import {
  ClipboardList,
  Database,
  FlaskConical,
  MonitorSmartphone,
  PenTool,
  Rocket,
} from "lucide-react";
import { WORK_STEPS } from "@/data/portfolio";
import ChoiceButton from "@/components/ChoiceButton";
import { useScene } from "./useScene";

const loadScene = () => import("./workScene");
const ICONS = {
  plan: ClipboardList,
  design: PenTool,
  build: MonitorSmartphone,
  api: Database,
  test: FlaskConical,
  launch: Rocket,
};

export default function WorkSystem() {
  const [step, setStep] = useState(0);
  const [mode, setMode] = useState("hand");
  const state = useMemo(() => ({ step, mode }), [step, mode]);
  const hostRef = useScene(loadScene, state);
  const current = WORK_STEPS[step];
  const last = WORK_STEPS.length - 1;

  return (
    <div className="grid items-center gap-8 lg:grid-cols-12">
      <div
        ref={hostRef}
        role="group"
        aria-label="How a project moves from plan to launch"
        className="scene h-[23rem] sm:h-[29rem] lg:col-span-7"
      >
        {WORK_STEPS.map((item, i) => {
          const Icon = ICONS[item.id];
          return (
            <button
              key={item.id}
              type="button"
              data-node={item.id}
              data-on={i <= step}
              data-tone={item.tone}
              aria-pressed={i === step}
              onClick={() => setStep(i)}
              className="node"
            >
              <Icon size={19} aria-hidden="true" />
              <span className="node-label">{item.name}</span>
            </button>
          );
        })}
      </div>

      <div data-tone={current.tone} className="lg:col-span-5">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Way of working">
          <ChoiceButton selected={mode === "hand"} onClick={() => setMode("hand")}>
            By hand
          </ChoiceButton>
          <ChoiceButton tone="violet" selected={mode === "ai"} onClick={() => setMode("ai")}>
            With AI tools
          </ChoiceButton>
        </div>

        <div className="mt-6 min-h-56" aria-live="polite">
          <h3 className="text-2xl font-semibold text-tone">
            {step + 1}. {current.name}
          </h3>
          <p className="mt-3 text-base leading-relaxed text-foreground">
            {mode === "ai" ? current.ai : current.hand}
          </p>
          <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
            You get: {current.result}
          </p>
        </div>

        <div className="flex gap-2">
          <ChoiceButton
            selected={false}
            tone={current.tone}
            disabled={step === 0}
            className="disabled:cursor-default disabled:opacity-40"
            onClick={() => setStep(step - 1)}
          >
            Back
          </ChoiceButton>
          <ChoiceButton tone={current.tone} selected={false} onClick={() => setStep(step === last ? 0 : step + 1)}>
            {step === last ? "Start again" : `Next: ${WORK_STEPS[step + 1].name}`}
          </ChoiceButton>
        </div>
      </div>
    </div>
  );
}
