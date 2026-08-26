import { Snowflake, Microwave, Flame, Bug, Wrench, type LucideIcon } from "lucide-react";

const ICON_MAP: Record<string, LucideIcon> = {
  snowflake: Snowflake,
  microwave: Microwave,
  flame: Flame,
  bug: Bug,
  wrench: Wrench,
};

export function getCategoryIcon(icon: string): LucideIcon {
  return ICON_MAP[icon] ?? Wrench;
}

export default function CategoryIcon({ icon, className }: { icon: string; className?: string }) {
  const Icon = getCategoryIcon(icon);
  return <Icon className={className} />;
}
