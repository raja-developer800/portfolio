import {
  SiClaude,
  SiCpanel,
  SiExpo,
  SiExpress,
  SiGithub,
  SiHostinger,
  SiMongodb,
  SiMysql,
  SiNextdotjs,
  SiNodedotjs,
  SiOpenai,
  SiReact,
  SiSocketdotio,
  SiTailwindcss,
  SiThreedotjs,
  SiVercel,
  SiVite,
} from "react-icons/si";
import { Orbit } from "lucide-react";

const ICONS = {
  react: SiReact,
  next: SiNextdotjs,
  vite: SiVite,
  tailwind: SiTailwindcss,
  three: SiThreedotjs,
  node: SiNodedotjs,
  expo: SiExpo,
  express: SiExpress,
  socket: SiSocketdotio,
  mysql: SiMysql,
  mongodb: SiMongodb,
  claude: SiClaude,
  codex: SiOpenai,
  antigravity: Orbit,
  github: SiGithub,
  vercel: SiVercel,
  hostinger: SiHostinger,
  cpanel: SiCpanel,
};

export default function SkillIcon({ id, size = 20 }) {
  const Icon = ICONS[id];
  return Icon ? <Icon size={size} aria-hidden="true" /> : null;
}
