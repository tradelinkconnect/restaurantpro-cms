import { createContext, useCallback, useEffect, useMemo, useState, type PropsWithChildren } from "react";
import type { Session, User } from "@supabase/supabase-js";
import { supabase } from "../lib/supabase";
import { fetchStaffProfile } from "../lib/staff";
import type { StaffProfile, StaffPermission } from "../types/staff";

type AdminProfile = StaffProfile;

interface LoginResult { success: boolean; error?: string }

interface AuthContextValue {
  session: Session | null;
  user: User | null;
  adminProfile: AdminProfile | null;
  isAuthenticated: boolean;
  isAdmin: boolean;
  isLoading: boolean;
  hasPermission: (permission: StaffPermission) => boolean;
  login: (email: string, password: string) => Promise<LoginResult>;
  logout: () => Promise<void>;
}

export const AuthContext = createContext<AuthContextValue | undefined>(undefined);

async function fetchAdminProfile(userId: string): Promise<AdminProfile | null> {
  return fetchStaffProfile(userId);
}

export function AuthProvider({ children }: PropsWithChildren) {
  const [session, setSession] = useState<Session | null>(null);
  const [adminProfile, setAdminProfile] = useState<AdminProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const applySession = useCallback(async (nextSession: Session | null) => {
    setSession(nextSession);
    if (!nextSession?.user) {
      setAdminProfile(null);
      return;
    }
    setAdminProfile(await fetchAdminProfile(nextSession.user.id));
  }, []);

  useEffect(() => {
    let mounted = true;

    supabase.auth.getSession().then(async ({ data, error }) => {
      if (error) console.error("Session initialization failed:", error.message);
      if (mounted) await applySession(error ? null : data.session);
    }).finally(() => {
      if (mounted) setIsLoading(false);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      if (!mounted) return;
      setIsLoading(true);
      window.setTimeout(() => {
        applySession(nextSession).finally(() => mounted && setIsLoading(false));
      }, 0);
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, [applySession]);

  const login = useCallback(async (email: string, password: string): Promise<LoginResult> => {
    setIsLoading(true);
    try {
      const { data, error } = await supabase.auth.signInWithPassword({ email: email.trim().toLowerCase(), password });
      if (error || !data.session?.user) return { success: false, error: "Invalid email address or password." };

      const profile = await fetchAdminProfile(data.session.user.id);
      if (!profile) {
        await supabase.auth.signOut();
        setSession(null);
        setAdminProfile(null);
        return { success: false, error: "This account is not authorized for the admin panel." };
      }

      setSession(data.session);
      setAdminProfile(profile);
      return { success: true };
    } catch (error) {
      console.error(error);
      return { success: false, error: "Unable to sign in. Please try again." };
    } finally {
      setIsLoading(false);
    }
  }, []);

  const logout = useCallback(async () => {
    await supabase.auth.signOut({ scope: "local" });
    setSession(null);
    setAdminProfile(null);
  }, []);

  const hasPermission = useCallback((permission: StaffPermission) => Boolean(adminProfile?.role.permissions.includes(permission)), [adminProfile]);

  const value = useMemo(() => ({
    session,
    user: session?.user ?? null,
    adminProfile,
    isAuthenticated: Boolean(session?.user),
    isAdmin: Boolean(adminProfile?.isActive),
    isLoading,
    login,
    logout,
    hasPermission,
  }), [session, adminProfile, isLoading, login, logout, hasPermission]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
