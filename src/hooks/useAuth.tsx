import { createContext, useContext, useEffect, useState, ReactNode } from "react";
import { AuthResponse, User, Session } from "@supabase/supabase-js";
import { useQueryClient } from "@tanstack/react-query";
import { supabase, isSupabaseConfigured } from "@/integrations/supabase/client";
import { enableDemoMode, disableDemoMode, isDemoMode } from "@/lib/demo-store";

interface AuthContextType {
  user: User | null;
  session: Session | null;
  loading: boolean;
  isDemo: boolean;
  signUp: (email: string, password: string, fullName: string) => Promise<{ data: AuthResponse["data"]; error: Error | null }>;
  signIn: (email: string, password: string) => Promise<{ error: Error | null }>;
  signInWithGoogle: () => Promise<{ error: Error | null }>;
  signInAsDemo: () => void;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

function createDemoUser(email = "admin@gympulse.dz", fullName?: string): User {
  const name = fullName || localStorage.getItem("gympulse_admin_name") || "Karim Benali";
  return {
    id: "demo-admin-001",
    app_metadata: { provider: "demo" },
    user_metadata: { full_name: name },
    aud: "authenticated",
    created_at: new Date().toISOString(),
    email,
  } as User;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [isDemo, setIsDemo] = useState<boolean>(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get("demo") === "true") {
      enableDemoMode();
      setUser(createDemoUser());
      setIsDemo(true);
      setLoading(false);
      return;
    }

    if (localStorage.getItem("gympulse_demo_mode") === "true") {
      enableDemoMode();
      setUser(createDemoUser());
      setIsDemo(true);
      setLoading(false);
      return;
    }

    if (!isSupabaseConfigured) {
      setLoading(false);
      return;
    }

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      if (localStorage.getItem("gympulse_demo_mode") === "true") return;
      setSession(nextSession);
      setUser(nextSession?.user ?? null);
      setIsDemo(false);
      setLoading(false);
    });

    supabase.auth.getSession()
      .then(({ data: { session: existingSession } }) => {
        if (localStorage.getItem("gympulse_demo_mode") === "true") return;
        setSession(existingSession);
        setUser(existingSession?.user ?? null);
        setLoading(false);
      })
      .catch(() => {
        setLoading(false);
      });

    return () => subscription.unsubscribe();
  }, []);

  const signInAsDemo = () => {
    enableDemoMode();
    queryClient.clear();
    setSession(null);
    setUser(createDemoUser());
    setIsDemo(true);
    setLoading(false);
  };

  const signUp = async (email: string, password: string, fullName: string) => {
    if (!isSupabaseConfigured) {
      enableDemoMode();
      localStorage.setItem("gympulse_admin_name", fullName);
      queryClient.clear();
      const demoUser = createDemoUser(email, fullName);
      setUser(demoUser);
      setIsDemo(true);
      return { data: { user: demoUser, session: null }, error: null };
    }
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { full_name: fullName },
        emailRedirectTo: window.location.origin,
      },
    });
    return { data, error: error as Error | null };
  };

  const signIn = async (email: string, password: string) => {
    if (!isSupabaseConfigured) {
      enableDemoMode();
      queryClient.clear();
      setUser(createDemoUser(email));
      setIsDemo(true);
      return { error: null };
    }
    disableDemoMode();
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (!error) setIsDemo(false);
    return { error: error as Error | null };
  };

  const signInWithGoogle = async () => {
    if (!isSupabaseConfigured) {
      signInAsDemo();
      return { error: null };
    }
    disableDemoMode();
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: window.location.origin,
      },
    });
    return { error: error as Error | null };
  };

  const signOut = async () => {
    if (isDemoMode() || isDemo) {
      disableDemoMode();
    }
    if (isSupabaseConfigured) {
      await supabase.auth.signOut().catch(() => undefined);
    }
    queryClient.clear();
    setSession(null);
    setUser(null);
    setIsDemo(false);
  };

  return (
    <AuthContext.Provider
      value={{ user, session, loading, isDemo, signUp, signIn, signInWithGoogle, signInAsDemo, signOut }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within AuthProvider");
  return context;
}
