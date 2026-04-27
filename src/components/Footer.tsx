"use client";

import { useState, useRef, useEffect } from "react";
import { Logo } from "./Logo";
import { Github, Twitter, Instagram } from "lucide-react";

const POPUPS: Record<string, { title: string; description: string }> = {
  // Platform
  "Explore Causes": {
    title: "Explore Causes",
    description: "Browse hundreds of local volunteer events — from beach cleanups to education camps. Filter by category, location, and date to find your perfect match.",
  },
  "How Ranks Work": {
    title: "How Ranks Work",
    description: "Every hour you volunteer earns XP. Climb from Seedling → Sprout → Advocate → Catalyst → Beacon. Higher ranks unlock exclusive brand rewards and certificates.",
  },
  "Brand Rewards": {
    title: "Brand Rewards",
    description: "Partner brands offer real discounts and perks to high-rank volunteers. Redeem your earned rewards directly from your dashboard.",
  },
  "Certificates": {
    title: "Certificates",
    description: "Download verified volunteer certificates for any event you've completed. Share them on LinkedIn or attach them to job applications.",
  },
  // For Orgs
  "Post an Event": {
    title: "Post an Event",
    description: "Create your organization, then publish volunteer events in minutes. Set volunteer caps, hours credit, and location — we handle the rest.",
  },
  "Verification": {
    title: "Organization Verification",
    description: "Get a verified badge by submitting your NGO registration documents. Verified orgs rank higher in search and build volunteer trust faster.",
  },
  "Pricing": {
    title: "Pricing",
    description: "Impacto is free for all NGOs and volunteers. Premium org plans with analytics and featured listings are coming soon.",
  },
  "Best Practices": {
    title: "Best Practices",
    description: "Learn how top organizations write compelling event descriptions, set realistic volunteer caps, and retain repeat volunteers.",
  },
  // Company
  "About": {
    title: "About Impacto",
    description: "Impacto was built for the Google Solution Challenge to turn volunteer hours into community currency. We believe impact should be visible and rewarded.",
  },
  "Blog": {
    title: "Blog",
    description: "Stories from the field — volunteer spotlights, org case studies, and product updates from the Impacto team.",
  },
  "Careers": {
    title: "Careers",
    description: "We're a small team with a big mission. If you care about civic tech and want to build tools that matter, we'd love to hear from you.",
  },
  "Contact": {
    title: "Contact Us",
    description: "Have a question or partnership idea? Reach us at hello@impacto.app — we read every message.",
  },
};

const FooterLink = ({ label }: { label: string }) => {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLLIElement>(null);
  const popup = POPUPS[label];

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    if (open) document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [open]);

  return (
    <li ref={ref} className="relative">
      <button
        onClick={() => setOpen(v => !v)}
        className="text-sm hover:text-amber transition-colors story-link text-left"
      >
        {label}
      </button>

      {open && popup && (
        <div className="absolute bottom-full left-0 mb-2 w-64 bg-white text-navy rounded-xl shadow-xl p-4 z-50 border border-white/20 animate-in fade-in slide-in-from-bottom-2 duration-150">
          <p className="font-semibold text-sm mb-1">{popup.title}</p>
          <p className="text-xs text-muted-foreground leading-relaxed">{popup.description}</p>
          {/* arrow */}
          <div className="absolute -bottom-1.5 left-5 w-3 h-3 bg-white border-r border-b border-white/20 rotate-45" />
        </div>
      )}
    </li>
  );
};

export const Footer = () => {
  return (
    <footer className="bg-navy text-stone/80 mt-24">
      <div className="container py-16">
        <div className="grid md:grid-cols-4 gap-12">
          <div className="space-y-4">
            <Logo variant="light" />
            <p className="text-sm text-stone/60 max-w-xs">
              The platform turning volunteer hours into community currency. Built with intent.
            </p>
            <div className="flex gap-3">
              {[Twitter, Instagram, Github].map((Icon, i) => (
                <a key={i} href="#" className="w-9 h-9 rounded-full bg-white/5 hover:bg-amber hover:text-navy hover:-translate-y-1 hover:rotate-6 flex items-center justify-center transition-all duration-300 backdrop-blur-sm">
                  <Icon className="w-4 h-4" />
                </a>
              ))}
            </div>
          </div>
          {[
            { title: "Platform", links: ["Explore Causes", "How Ranks Work", "Brand Rewards", "Certificates"] },
            { title: "For Orgs", links: ["Post an Event", "Verification", "Pricing", "Best Practices"] },
            { title: "Company", links: ["About", "Blog", "Careers", "Contact"] },
          ].map(group => (
            <div key={group.title}>
              <h4 className="font-mono text-xs uppercase tracking-widest text-amber mb-4">{group.title}</h4>
              <ul className="space-y-2">
                {group.links.map(l => <FooterLink key={l} label={l} />)}
              </ul>
            </div>
          ))}
        </div>
        <div className="border-t border-white/10 mt-12 pt-6 flex flex-col md:flex-row items-center justify-between gap-2 text-xs text-stone/50">
          <p>© {new Date().getFullYear()} Impacto. Made for the Google Solution Challenge.</p>
        </div>
      </div>
    </footer>
  );
};
