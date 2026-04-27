"use client";

import { useSession } from "@clerk/clerk-react";
import { createClient } from "@supabase/supabase-js";
import { useMemo } from "react";
import type { Database } from "@/integrations/supabase/types";

export function useSupabase() {
  const { session } = useSession();

  return useMemo(() => {
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

    if (!supabaseUrl || !supabaseKey) {
      throw new Error("Missing Supabase environment variables");
    }

    return createClient<Database>(supabaseUrl, supabaseKey, {
      global: {
        fetch: async (url, options: RequestInit = {}) => {
          const clerkToken = await session?.getToken({ template: "supabase" });

          const headers = new Headers(options?.headers);
          if (clerkToken) {
            headers.set("Authorization", `Bearer ${clerkToken}`);
          }

          return fetch(url, {
            ...options,
            headers,
          });
        },
      },
    });
  }, [session]);
}
