"use client";

import { ReactNode } from "react";
import { useReveal } from "@/hooks/use-reveal";
import { cn } from "@/lib/utils";

interface RevealProps {
  children: ReactNode;
  delay?: number;
  className?: string;
  as?: "div" | "section" | "article" | "li" | "header";
  /** Animation variant. Default fades up. */
  variant?: "up" | "fade" | "scale" | "left" | "right";
}

const variantClass: Record<NonNullable<RevealProps["variant"]>, string> = {
  up: "translate-y-8",
  fade: "translate-y-0",
  scale: "scale-95",
  left: "-translate-x-8",
  right: "translate-x-8",
};

export const Reveal = ({
  children,
  delay = 0,
  className,
  as: Tag = "div",
  variant = "up",
}: RevealProps) => {
  const { ref, shown } = useReveal<HTMLDivElement>();
  return (
    <Tag
      ref={ref as never}
      style={{ transitionDelay: `${delay}ms` }}
      className={cn(
        "transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform",
        shown ? "opacity-100 translate-x-0 translate-y-0 scale-100" : `opacity-0 ${variantClass[variant]}`,
        className,
      )}
    >
      {children}
    </Tag>
  );
};
