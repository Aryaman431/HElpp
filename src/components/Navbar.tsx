"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useLocation, useNavigate } from "@/lib/router";
import { Logo } from "./Logo";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem,
  DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { LogOut, User as UserIcon, LayoutDashboard, Building2, Menu, X } from "lucide-react";
import { ThemeToggle } from "./ThemeToggle";

export const Navbar = () => {
  const { user, signOut } = useAuth();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [hasOrg, setHasOrg] = useState(false);
  const [displayName, setDisplayName] = useState("");
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!user) { setHasOrg(false); setDisplayName(""); return; }
    supabase.from("organizations").select("id").eq("owner_id", user.id).maybeSingle()
      .then(({ data }) => setHasOrg(!!data));
    supabase.from("profiles").select("display_name").eq("id", user.id).maybeSingle()
      .then(({ data }) => setDisplayName(data?.display_name || ""));
  }, [user]);

  const links = [
    { to: "/explore", label: "Explore" },
    { to: "/rewards", label: "Rewards" },
    { to: "/ranks", label: "Ranks" },
  ];

  const handleSignOut = async () => {
    await signOut();
    navigate("/");
  };

  return (
    <header className={`fixed top-0 inset-x-0 z-50 transition-all duration-500 ${scrolled ? "py-2" : "py-4"}`}>
      <div className="container">
        <nav className={`glass rounded-2xl px-4 md:px-6 py-3 flex items-center justify-between transition-all duration-500 ${scrolled ? "shadow-card scale-[0.99]" : ""}`}>
          <Logo />

          <div className="hidden md:flex items-center gap-1">
            {links.map(l => (
              <Link
                key={l.to}
                href={l.to}
                className={`relative px-4 py-2 text-sm font-medium rounded-lg transition-all duration-300 ${
                  location.pathname === l.to ? "text-navy bg-white/60 shadow-sm" : "text-navy/70 hover:text-navy hover:bg-white/40 hover:-translate-y-0.5"
                }`}
              >
                {l.label}
                {location.pathname === l.to && (
                  <span className="absolute -bottom-0.5 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-amber animate-pulse" />
                )}
              </Link>
            ))}
          </div>

          <div className="hidden md:flex items-center gap-2">
            {user ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="gap-2 rounded-full hover:bg-white/60">
                    <Avatar className="w-8 h-8 ring-2 ring-amber/40">
                      <AvatarFallback className="bg-gradient-amber text-white text-xs font-semibold">
                        {(displayName || user.primaryEmailAddress?.emailAddress || "U").charAt(0).toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                    <span className="text-sm font-medium max-w-[120px] truncate">{displayName || "Account"}</span>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56 glass-card border-white/60">
                  <DropdownMenuLabel className="font-mono text-xs uppercase tracking-wider text-muted-foreground">
                    Signed in
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={() => navigate("/dashboard")}>
                    <LayoutDashboard className="mr-2 h-4 w-4" /> Dashboard
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => navigate("/profile")}>
                    <UserIcon className="mr-2 h-4 w-4" /> Profile
                  </DropdownMenuItem>
                  {hasOrg ? (
                    <DropdownMenuItem onClick={() => navigate("/org")}>
                      <Building2 className="mr-2 h-4 w-4" /> My Organization
                    </DropdownMenuItem>
                  ) : (
                    <DropdownMenuItem onClick={() => navigate("/org/new")}>
                      <Building2 className="mr-2 h-4 w-4" /> Become an Organization
                    </DropdownMenuItem>
                  )}
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={handleSignOut} className="text-destructive">
                    <LogOut className="mr-2 h-4 w-4" /> Sign out
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <>
                <Button
                  variant="ghost"
                  onClick={() => navigate("/auth")}
                  className="text-navy hover:text-navy hover:bg-white/60 dark:text-foreground dark:hover:text-foreground dark:hover:bg-white/10"
                >
                  Log in
                </Button>
                <Button onClick={() => navigate("/auth?mode=signup")} className="bg-navy text-stone hover:bg-navy-soft rounded-full px-5 shadow-card hover:shadow-amber hover:-translate-y-0.5 transition-all">
                  Join a Cause
                </Button>
              </>
            )}
            <ThemeToggle />
          </div>

          <div className="md:hidden flex items-center gap-2">
            <ThemeToggle />
            <button onClick={() => setMobileOpen(v => !v)} className="p-2 text-foreground">
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </nav>

        {mobileOpen && (
          <div className="md:hidden mt-2 glass-card p-4 space-y-2 animate-fade-in-up">
            {links.map(l => (
              <Link key={l.to} href={l.to} onClick={() => setMobileOpen(false)}
                className="block px-4 py-2 text-sm font-medium rounded-lg hover:bg-white/60">
                {l.label}
              </Link>
            ))}
            <div className="border-t border-white/40 pt-2">
              {user ? (
                <>
                  <Link href="/dashboard" onClick={() => setMobileOpen(false)} className="block px-4 py-2 text-sm font-medium rounded-lg hover:bg-white/60">Dashboard</Link>
                  <button onClick={handleSignOut} className="block w-full text-left px-4 py-2 text-sm font-medium rounded-lg text-destructive hover:bg-white/60">Sign out</button>
                </>
              ) : (
                <>
                  <Link href="/auth" onClick={() => setMobileOpen(false)} className="block px-4 py-2 text-sm font-medium rounded-lg hover:bg-white/60">Log in</Link>
                  <Link href="/auth?mode=signup" onClick={() => setMobileOpen(false)} className="block px-4 py-2 text-sm font-medium rounded-lg bg-navy text-stone text-center">Join a Cause</Link>
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </header>
  );
};
