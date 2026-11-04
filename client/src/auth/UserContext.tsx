import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { useAuth } from './AuthContext';
import { api } from '../api';

export type Role = 'admin' | 'pro' | 'guest';

/** A user row, as the server answers it. */
export interface AppUser {
  email: string;
  name: string;
  /** The name shown in the account menu, when the user picked one. */
  nickname?: string;
  picture: string;
  role: Role;
  createdAt: string;
  lastLoginAt: string | null;
}

interface UserCtx {
  user: AppUser | null;
  isLoading: boolean;
  isAdmin: boolean;
  refresh: () => Promise<void>;
}

const Ctx = createContext<UserCtx | undefined>(undefined);

export const UserProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { firebaseUser, isAuthenticated } = useAuth();
  const [user, setUser] = useState<AppUser | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  // The email the server last answered for: until it answers for the signed-in user, the user is
  // still loading, so a guard never takes "not checked yet" for "not allowed".
  const [checkedFor, setCheckedFor] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    if (!firebaseUser?.email) {
      setUser(null);
      return;
    }
    setIsLoading(true);
    try {
      // Upserts on the server and answers the user's row.
      const u = await api.post<AppUser>('/api/auth/login', {
        email: firebaseUser.email,
        name: firebaseUser.displayName || '',
        picture: firebaseUser.photoURL || '',
      });
      setUser(u);
    } catch (e) {
      console.error('[UserContext] /api/auth/login failed', e);
      setUser(null);
    } finally {
      setIsLoading(false);
      setCheckedFor(firebaseUser.email);
    }
  }, [firebaseUser?.email, firebaseUser?.displayName, firebaseUser?.photoURL]);

  useEffect(() => {
    if (isAuthenticated) refresh();
    else setUser(null);
  }, [isAuthenticated, refresh]);

  return (
    <Ctx.Provider
      value={{
        user,
        isLoading: isLoading || (isAuthenticated && checkedFor !== (firebaseUser?.email ?? null)),
        isAdmin: user?.role === 'admin',
        refresh,
      }}
    >
      {children}
    </Ctx.Provider>
  );
};

export function useAppUser(): UserCtx {
  const v = useContext(Ctx);
  if (!v) throw new Error('useAppUser must be inside <UserProvider>');
  return v;
}
