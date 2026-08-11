import {
  BookOpen,
  Briefcase,
  Building2,
  ClipboardList,
  GraduationCap,
  HeartPulse,
  Landmark,
  Scale,
  ShieldCheck,
  type LucideIcon
} from 'lucide-react';

const ICON_MAP: Record<string, LucideIcon> = {
  ShieldCheck,
  HeartPulse,
  BookOpen,
  Briefcase,
  Landmark,
  Building2,
  Scale,
  GraduationCap,
  ClipboardList,
};

export default function ContestIcon({ name, size = 24, className }: { name: string; size?: number; className?: string }) {
  const Icon = ICON_MAP[name] ?? Landmark;
  return <Icon size={size} className={className} />;
}
