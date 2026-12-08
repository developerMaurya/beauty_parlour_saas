'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import { GoogleOAuthProvider } from '@react-oauth/google';
import type { AuthUser } from '@/types';
import {
  clearAuthSession,
  loadAuthSession,
  saveAuthSession,
  type StoredAuthSession,
} from '@/lib/auth';
import { CustomerAuthModal } from '@/components/CustomerAuthModal';

interface AuthContextValue {
  user: AuthUser | null;
  accessToken: string | null;
  ready: boolean;
  setSession: (session: StoredAuthSession) => void;
  logout: () => void;
  openCustomerAuthModal: () => void;
}

const AuthContext = createContext<AuthContextValue>({
  user: null,
  accessToken: null,
  ready: false,
  setSession: () => undefined,
  logout: () => undefined,
  openCustomerAuthModal: () => undefined,
});

export function useAuth() {
  return useContext(AuthContext);
}

export function Providers({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [ready, setReady] = useState(false);
  const [customerModalOpen, setCustomerModalOpen] = useState(false);

  useEffect(() => {
    const stored = loadAuthSession();
    if (stored?.accessToken && stored?.user) {
      setUser(stored.user);
      setAccessToken(stored.accessToken);
    }
    setReady(true);

    const onExpired = () => {
      setUser(null);
      setAccessToken(null);
    };
    window.addEventListener('kashi-auth-expired', onExpired);
    return () => window.removeEventListener('kashi-auth-expired', onExpired);
  }, []);

  const setSession = (session: StoredAuthSession) => {
    saveAuthSession(session);
    setUser(session.user);
    setAccessToken(session.accessToken);
  };

  const logout = () => {
    clearAuthSession();
    setUser(null);
    setAccessToken(null);
  };

  const openCustomerAuthModal = () => setCustomerModalOpen(true);

  const googleClientId =
    process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID || 'placeholder-google-client-id';

  return (
    <GoogleOAuthProvider clientId={googleClientId}>
      <AuthContext.Provider
        value={{ user, accessToken, ready, setSession, logout, openCustomerAuthModal }}
      >
        {children}
        <CustomerAuthModal
          open={customerModalOpen}
          onClose={() => setCustomerModalOpen(false)}
          onAuthenticated={(session) => setSession(session)}
        />
      </AuthContext.Provider>
    </GoogleOAuthProvider>
  );
}
