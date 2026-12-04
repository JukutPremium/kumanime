import { Bookmark, BookOpen, CalendarDays, Compass, Tv } from "lucide-react";
import type { ComponentProps } from "react";

const ICONS = {
  tv: Tv,
  book: BookOpen,
  calendar: CalendarDays,
  compass: Compass,
  bookmark: Bookmark,
} as const;

export type NavIconName = keyof typeof ICONS;

export default function NavIcon({ name, ...props }: { name: NavIconName } & ComponentProps<"svg">) {
  const Icon = ICONS[name];
  return <Icon aria-hidden {...props} />;
}
