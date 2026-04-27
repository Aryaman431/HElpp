"use client";

import { Award, Sparkles, Star, Crown, Gem, Trophy } from "lucide-react";

export interface Rank {
  level: number;
  name: string;
  minHours: number;
  maxHours: number | null;
  icon: typeof Award;
  color: string;
  glow: string;
  description: string;
}

export const RANKS: Rank[] = [
  { level: 1, name: "Spark",     minHours: 0,   maxHours: 10,  icon: Sparkles, color: "from-zinc-400 to-zinc-500",     glow: "hsl(220 10% 60%)",  description: "Just getting started — every spark matters." },
  { level: 2, name: "Kindler",   minHours: 10,  maxHours: 25,  icon: Star,     color: "from-amber-300 to-amber-500",   glow: "hsl(38 95% 55%)",   description: "Building momentum, lighting the way." },
  { level: 3, name: "Beacon",    minHours: 25,  maxHours: 50,  icon: Award,    color: "from-orange-400 to-rose-500",   glow: "hsl(20 90% 55%)",   description: "A reliable light for the community." },
  { level: 4, name: "Catalyst",  minHours: 50,  maxHours: 100, icon: Trophy,   color: "from-rose-500 to-fuchsia-600",  glow: "hsl(330 80% 55%)",  description: "You make change happen wherever you go." },
  { level: 5, name: "Luminary",  minHours: 100, maxHours: 200, icon: Gem,      color: "from-violet-500 to-indigo-600", glow: "hsl(260 80% 60%)",  description: "An inspiration — others follow your lead." },
  { level: 6, name: "Vanguard",  minHours: 200, maxHours: null,icon: Crown,    color: "from-indigo-600 to-emerald-500",glow: "hsl(150 70% 50%)",  description: "Elite. A force of nature for good." },
];

export const getRank = (level: number): Rank => RANKS.find(r => r.level === level) ?? RANKS[0];

export const getRankByHours = (hours: number): Rank => {
  for (let i = RANKS.length - 1; i >= 0; i--) {
    if (hours >= RANKS[i].minHours) return RANKS[i];
  }
  return RANKS[0];
};

export const getNextRank = (level: number): Rank | null => RANKS[level] ?? null;

export const progressToNext = (hours: number): { current: Rank; next: Rank | null; percent: number; toNext: number } => {
  const current = getRankByHours(hours);
  const next = getNextRank(current.level);
  if (!next) return { current, next: null, percent: 100, toNext: 0 };
  const span = next.minHours - current.minHours;
  const inRank = hours - current.minHours;
  return {
    current,
    next,
    percent: Math.min(100, Math.round((inRank / span) * 100)),
    toNext: Math.max(0, next.minHours - hours),
  };
};

export const CATEGORY_LABELS: Record<string, string> = {
  environment: "Environment",
  education: "Education",
  health: "Health",
  community: "Community",
  animals: "Animals",
  elderly: "Elderly Care",
  disaster_relief: "Disaster Relief",
  other: "Other",
};

export const CATEGORY_COLORS: Record<string, string> = {
  environment: "bg-emerald-100 text-emerald-800",
  education: "bg-sky-100 text-sky-800",
  health: "bg-rose-100 text-rose-800",
  community: "bg-amber-100 text-amber-800",
  animals: "bg-orange-100 text-orange-800",
  elderly: "bg-violet-100 text-violet-800",
  disaster_relief: "bg-red-100 text-red-800",
  other: "bg-zinc-100 text-zinc-800",
};
