"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "@/lib/router";
import { SignIn, SignUp } from "@clerk/clerk-react";
import { Logo } from "@/components/Logo";
import { ArrowLeft, Sparkles } from "lucide-react";
import heroImg from "@/assets/hero-volunteers.jpg";

const AuthForm = () => {
  const [params] = useSearchParams();
  const initialMode = params.get("mode") === "signup" ? "signup" : "login";
  const [mode, setMode] = useState<"login" | "signup">(initialMode);
  const redirectUrl = params.get("redirect") || "/dashboard";

  return (
    <div className="w-full max-w-md space-y-8">
      <div className="space-y-3">
        <span className="eyebrow">{mode === "signup" ? "Join the movement" : "Welcome back"}</span>
        <h1 className="text-4xl font-bold tracking-tight text-navy">
          {mode === "signup" ? "Start changing things." : "Sign in to keep going."}
        </h1>
        <p className="text-muted-foreground">
          {mode === "signup"
            ? "Find local causes, earn ranks, unlock brand rewards."
            : "Continue building your impact."}
        </p>
      </div>

      <div className="flex justify-center w-full">
        {mode === "signup" ? (
          <SignUp routing="virtual" fallbackRedirectUrl={redirectUrl} />
        ) : (
          <SignIn routing="virtual" fallbackRedirectUrl={redirectUrl} />
        )}
      </div>

      <div className="text-center text-sm text-muted-foreground mt-4">
        {mode === "signup" ? "Already have an account?" : "New to Impacto?"}{" "}
        <button onClick={() => setMode(mode === "signup" ? "login" : "signup")} className="text-amber font-semibold hover:underline">
          {mode === "signup" ? "Sign in" : "Create one"}
        </button>
      </div>

      <div className="glass-card p-4 flex items-start gap-3 text-sm mt-8">
        <Sparkles className="w-4 h-4 text-amber mt-0.5 flex-shrink-0" />
        <p className="text-muted-foreground">
          Want to post events for your NGO? Sign up first, then create your organization from the dashboard.
        </p>
      </div>
    </div>
  );
};

const Auth = () => {
  return (
    <div className="min-h-screen flex bg-stone">
      {/* Left: form */}
      <div className="flex-1 flex flex-col p-6 md:p-12">
        <div className="flex justify-between items-center">
          <Logo />
          <Link href="/" className="text-sm text-muted-foreground hover:text-navy flex items-center gap-1.5">
            <ArrowLeft className="w-4 h-4" /> Home
          </Link>
        </div>
        <div className="flex-1 flex items-center justify-center pt-8">
          <Suspense fallback={<div className="w-full max-w-md h-64 animate-pulse rounded-xl bg-muted" />}>
            <AuthForm />
          </Suspense>
        </div>
      </div>

      {/* Right: visual */}
      <div className="hidden lg:block flex-1 relative overflow-hidden">
        <img src={heroImg.src} alt="Volunteers planting trees" className="absolute inset-0 w-full h-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-tr from-navy/80 via-navy/30 to-transparent" />
        <div className="absolute bottom-12 left-12 right-12 text-stone space-y-4">
          <span className="font-mono text-xs uppercase tracking-widest text-amber">Impact, in motion</span>
          <h2 className="text-4xl font-bold leading-tight max-w-md">
            "I started with a Saturday cleanup. Now I'm a Beacon."
          </h2>
          <p className="text-stone/80 max-w-md">— Aisha, Catalyst rank • 67 hrs this year</p>
        </div>
      </div>
    </div>
  );
};

export default Auth;
