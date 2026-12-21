import {
  Activity,
  Atom,
  Award,
  BookOpen,
  Code2,
  Compass,
  FlaskConical,
  GraduationCap,
  HeartPulse,
  Library,
  Music,
  Music2,
  ShieldCheck,
  Sparkles,
  Trophy,
  Users,
  type LucideProps,
} from "lucide-react";

const ICON_MAP: Record<string, React.ComponentType<LucideProps>> = {
  Activity,
  Atom,
  Award,
  BookOpen,
  Code2,
  Compass,
  FlaskConical,
  GraduationCap,
  HeartPulse,
  Library,
  Music,
  Music2,
  ShieldCheck,
  Sparkles,
  Trophy,
  Users,
};

export function DynamicIcon({
  name,
  className = "w-5 h-5",
}: {
  name: string;
  className?: string;
}) {
  const Icon = ICON_MAP[name] ?? GraduationCap;
  return <Icon className={className} aria-hidden="true" />;
}
