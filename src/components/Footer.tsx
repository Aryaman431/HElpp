"use client";

import { Logo } from "./Logo";
import { Github, Twitter, Instagram, Heart } from "lucide-react";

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
                {group.links.map(l => (
                  <li key={l}><a href="#" className="text-sm hover:text-amber transition-colors story-link">{l}</a></li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="border-t border-white/10 mt-12 pt-6 flex flex-col md:flex-row items-center justify-between gap-2 text-xs text-stone/50">
          <p>© {new Date().getFullYear()} Impacto. Made for the Google Solution Challenge.</p>
          <p className="flex items-center gap-1.5">Made with <Heart className="w-3 h-3 fill-amber text-amber" /> for changemakers</p>
        </div>
      </div>
    </footer>
  );
};
