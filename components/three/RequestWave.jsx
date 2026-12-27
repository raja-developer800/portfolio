"use client";

import { useEffect, useMemo, useState } from "react";
import { Bot, Database, MonitorSmartphone, Radio, Server } from "lucide-react";
import { FLOWS, STOPS } from "@/data/portfolio";
import ChoiceButton from "@/components/ChoiceButton";
import { useScene } from "./useScene";

const loadScene = () => import("./waveScene");
const ICONS = { screen: MonitorSmartphone, api: Server, ai: Bot, data: Database, live: Radio };

export default function RequestWave() {
  const [flowId, setFlowId] = useState(FLOWS[0].id);
  const [stop, setStop] = useState("screen");
  const [playing, setPlaying] = useState(false);

  const flow = FLOWS.find((item) => item.id === flowId);
  const route = STOPS.filter((item) => flow.stops[item.id]);
  const index = route.findIndex((item) => item.id === stop);
  const current = route[index];
  const atEnd = index === route.length - 1;

  const state = useMemo(() => ({ stop }), [stop]);
  const hostRef = useScene(loadScene, state);

  // While playing, stay at each stop long enough to read it.
  const nextId = route[index + 1]?.id;
  useEffect(() => {
    if (!playing || !nextId) return;
    const timer = setTimeout(() => {
      setStop(nextId);
      if (nextId === route.at(-1).id) setPlaying(false);
    }, 3800);
    return () => clearTimeout(timer);
  });

  const start = (id) => {
    setFlowId(id);
    setStop("screen");
    setPlaying(true);
  };

  return (
    <div>
      <div className="flex flex-wrap gap-2" role="group" aria-label="Choose an action to follow">
        {FLOWS.map((item) => (
          <ChoiceButton key={item.id} selected={item.id === flowId} onClick={() => start(item.id)}>
            {item.name}
          </ChoiceButton>
        ))}
      </div>

      <div
        ref={hostRef}
        role="group"
        aria-label="Stops the request passes"
        className="scene mt-4 h-64 sm:h-80"
      >
        {STOPS.map((item) => {
          const Icon = ICONS[item.id];
          const position = route.findIndex((entry) => entry.id === item.id);
          const used = position !== -1;
          return (
            <button
              key={item.id}
              type="button"
              data-node={item.id}
              data-on={used && position <= index}
              data-tone={item.id === "ai" ? "ai" : "hand"}
              disabled={!used}
              aria-pressed={item.id === stop}
              onClick={() => {
                setPlaying(false);
                setStop(item.id);
              }}
              className="node disabled:cursor-default disabled:border-dashed disabled:opacity-60"
            >
              <Icon size={19} aria-hidden="true" />
              <span className="node-label">{item.name}</span>
            </button>
          );
        })}
      </div>

      <div className="flex min-h-40 flex-col gap-4 sm:min-h-28 sm:flex-row sm:items-start sm:justify-between">
        <div className="max-w-2xl">
          <p className={`font-medium ${stop === "ai" ? "text-ai" : "text-hand"}`}>
            {index + 1} of {route.length}: {current.name}{" "}
            <span className="font-normal text-muted-foreground">({current.tech})</span>
          </p>
          <p className="mt-2 text-base leading-relaxed text-foreground">{flow.stops[stop]}</p>
        </div>
        <ChoiceButton
          selected={false}
          className="self-start whitespace-nowrap"
          onClick={() => {
            if (playing) setPlaying(false);
            else if (atEnd) start(flowId);
            else setPlaying(true);
          }}
        >
          {playing ? "Pause" : atEnd ? "Play again" : "Play"}
        </ChoiceButton>
      </div>
    </div>
  );
}
