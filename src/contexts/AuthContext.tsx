"use client";

import { createContext, useContext, ReactNode } from "react";
import { useUser, useAuth as useClerkAuth, useSession } from "@clerk/clerk-react";
import type { UserResource, ActiveSessionResource } from "@clerk/types";

interface AuthContextValue {
  user: UserResource | undefined | null;
  session: any;
  loading: boolean;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue>({
  user: null,
  session: null,
  loading: true,
  signOut: async () => {},
});

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const { user, isLoaded: userLoaded } = useUser();
  const { session } = useSession();
  const { isLoaded: authLoaded, signOut } = useClerkAuth();

  const loading = !userLoaded || !authLoaded;

  return (
    <AuthContext.Provider value={{ user, session, loading, signOut: () => signOut() }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
