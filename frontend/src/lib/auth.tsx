import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { api, session, setSessionExpiredHandler } from './api';
import type { User } from './types';

interface Session { user: User; token: string }
interface Auth {
  user: User | null;
  signIn: (mode: 'login' | 'register', form: Record<string, string>) => Promise<void>;
  signOut: () => void;
}

const AuthContext = createContext<Auth | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [current, setCurrent] = useState(() => session.read<Session>());

  const signOut = () => { session.clear(); setCurrent(null); };
  useEffect(() => setSessionExpiredHandler(signOut), []);

  const signIn: Auth['signIn'] = async (mode, form) => {
    const next = await api<Session>(`/auth/${mode}`, 'POST', form);
    session.write(next);
    setCurrent(next);
  };

  return <AuthContext.Provider value={{ user: current?.user ?? null, signIn, signOut }}>{children}</AuthContext.Provider>;
}

export function useAuth(): Auth {
  const auth = useContext(AuthContext);
  if (!auth) throw new Error('useAuth must be used inside AuthProvider');
  return auth;
}
