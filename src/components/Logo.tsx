"use client";

import { Heart } from "lucide-react";
import Link from "next/link";

export const Logo = ({ variant = "dark" }: { variant?: "dark" | "light" }) => {
  const text = variant === "light" ? "text-stone" : "text-navy";
  return (
    <Link href="/" className="flex items-center gap-2 group">
      <div className="relative w-8 h-8 rounded-lg bg-gradient-amber flex items-center justify-center shadow-amber group-hover:scale-105 transition-transform">
        <Heart className="w-4 h-4 text-white fill-white" strokeWidth={2.5} />
      </div>
      <span className={`text-xl font-bold tracking-tight ${text}`}>
        Impacto
      </span>
    </Link>
  );
};
