'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { GoogleLogin } from '@react-oauth/google';
import { X, Lock, Mail, User, Phone, ArrowRight, Sparkles } from 'lucide-react';
import { authService } from '@/services/apiServices';
import { resolvePortalHome } from '@/lib/auth';

interface Props {
  open: boolean;
  onClose: () => void;
  onAuthenticated: (session: { accessToken: string; refreshToken?: string; user: any }) => void;
}

export function CustomerAuthModal({ open, onClose, onAuthenticated }: Props) {
  const router = useRouter();
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [accountType, setAccountType] = useState<'customer' | 'admin'>('customer');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [identifier, setIdentifier] = useState('admin@gmail.com');
  const [password, setPassword] = useState('admin@123');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  if (!open) return null;

  async function quickAdminLogin() {
    setError('');
    setLoading(true);
    try {
      const res = await authService.login('admin', {
        email: 'admin@gmail.com',
        password: 'admin@123',
      });
      if (!res?.data?.accessToken || !res?.data?.user) {
        throw new Error('Invalid admin credentials');
      }
      onAuthenticated({
        accessToken: res.data.accessToken,
        refreshToken: res.data.refreshToken,
        user: res.data.user,
      });
      onClose();
      router.push('/admin');
    } catch (err: any) {
      setError(err?.message || 'Unable to sign in as Admin.');
    } finally {
      setLoading(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      if (mode === 'login') {
        const trimmed = identifier.trim();
        const payload = trimmed.includes('@')
          ? { email: trimmed, password }
          : { phone: trimmed, identifier: trimmed, username: trimmed, password };
        const res = await authService.unifiedLogin(payload);
        if (!res?.data?.accessToken || !res?.data?.user) {
          throw new Error('Invalid login credentials');
        }
        onAuthenticated({
          accessToken: res.data.accessToken,
          refreshToken: res.data.refreshToken,
          user: res.data.user,
        });
        onClose();
        router.push(resolvePortalHome(res.data.user));
      } else {
        const res =
          accountType === 'admin'
            ? await authService.registerAdmin({
                name: name.trim(),
                phone: phone.trim(),
                email: identifier.trim(),
                password,
              })
            : await authService.registerCustomer({
                name: name.trim(),
                phone: phone.trim(),
                email: identifier.trim() || undefined,
                password,
              });
        if (!res?.data?.accessToken || !res?.data?.user) {
          throw new Error('Registration failed');
        }
        onAuthenticated({
          accessToken: res.data.accessToken,
          refreshToken: res.data.refreshToken,
          user: res.data.user,
        });
        onClose();
        router.push(resolvePortalHome(res.data.user));
      }
    } catch (err: any) {
      setError(err?.message || 'Unable to sign in. Please check details.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 100,
        background: 'rgba(15, 10, 28, 0.6)',
        backdropFilter: 'blur(6px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '1rem',
      }}
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          width: '100%',
          maxWidth: '430px',
          background: '#ffffff',
          borderRadius: '20px',
          border: '1px solid #E5E7EB',
          boxShadow: '0 24px 60px rgba(30, 2, 45, 0.28)',
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            background: '#09090B',
            padding: '18px 20px',
            color: '#ffffff',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <div>
            <span style={{ fontSize: '10.5px', fontWeight: 700, color: '#D4D4D8', textTransform: 'uppercase', letterSpacing: '0.6px' }}>
              Kashi Unified Portal
            </span>
            <h3 style={{ margin: '2px 0 0', fontSize: '17px', fontWeight: 800 }}>
              {mode === 'login' ? 'Sign In (Admin / Client)' : 'Create New Account'}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            style={{ background: 'rgba(255,255,255,0.18)', border: 'none', borderRadius: '8px', padding: '6px', color: '#fff', cursor: 'pointer' }}
          >
            <X size={16} />
          </button>
        </div>

        <div style={{ padding: '20px' }}>
          {/* Mode Tabs */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px', padding: '4px', background: '#F8F5F0', borderRadius: '10px', marginBottom: '16px' }}>
            {(['login', 'register'] as const).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => {
                  setMode(m);
                  setError('');
                  if (m === 'register') {
                    setIdentifier('');
                    setPassword('');
                  } else {
                    setIdentifier('admin@gmail.com');
                    setPassword('admin@123');
                  }
                }}
                style={{
                  padding: '8px',
                  borderRadius: '8px',
                  border: 'none',
                  background: mode === m ? '#ffffff' : 'transparent',
                  color: mode === m ? '#09090B' : '#64748b',
                  fontWeight: 700,
                  fontSize: '12.5px',
                  cursor: 'pointer',
                  boxShadow: mode === m ? '0 1px 4px rgba(0,0,0,0.06)' : 'none',
                }}
              >
                {m === 'login' ? 'Sign In' : 'Create Account'}
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '11px' }}>
            {mode === 'register' && (
              <>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px' }}>
                  {(['customer', 'admin'] as const).map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => setAccountType(t)}
                      style={{
                        padding: '7px',
                        borderRadius: '8px',
                        border: accountType === t ? '1px solid #09090B' : '1px solid #e2e8f0',
                        background: accountType === t ? '#09090B' : '#f8fafc',
                        color: accountType === t ? '#ffffff' : '#475569',
                        fontSize: '11.5px',
                        fontWeight: 700,
                        cursor: 'pointer',
                      }}
                    >
                      {t === 'customer' ? 'Customer Account' : 'Admin Account'}
                    </button>
                  ))}
                </div>
                <div style={{ position: 'relative' }}>
                  <User size={15} style={{ position: 'absolute', left: '12px', top: '12px', color: '#94a3b8' }} />
                  <input
                    required
                    placeholder="Full Name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    style={{ width: '100%', padding: '10px 12px 10px 36px', borderRadius: '10px', border: '1px solid #e2e8f0', fontSize: '13px' }}
                  />
                </div>
                <div style={{ position: 'relative' }}>
                  <Phone size={15} style={{ position: 'absolute', left: '12px', top: '12px', color: '#94a3b8' }} />
                  <input
                    required={accountType === 'customer'}
                    placeholder="Mobile Number"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    style={{ width: '100%', padding: '10px 12px 10px 36px', borderRadius: '10px', border: '1px solid #e2e8f0', fontSize: '13px' }}
                  />
                </div>
              </>
            )}

            <div style={{ position: 'relative' }}>
              <Mail size={15} style={{ position: 'absolute', left: '12px', top: '12px', color: '#94a3b8' }} />
              <input
                required={mode === 'login' || accountType === 'admin'}
                placeholder={mode === 'login' ? 'Email or Mobile Number' : accountType === 'admin' ? 'Email Address (Required)' : 'Email (Optional)'}
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                style={{ width: '100%', padding: '10px 12px 10px 36px', borderRadius: '10px', border: '1px solid #e2e8f0', fontSize: '13px' }}
              />
            </div>

            <div style={{ position: 'relative' }}>
              <Lock size={15} style={{ position: 'absolute', left: '12px', top: '12px', color: '#94a3b8' }} />
              <input
                required
                type="password"
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                style={{ width: '100%', padding: '10px 12px 10px 36px', borderRadius: '10px', border: '1px solid #e2e8f0', fontSize: '13px' }}
              />
            </div>

            {mode === 'login' && (
              <div style={{ display: 'grid', gap: '6px' }}>
                <button
                  type="button"
                  onClick={quickAdminLogin}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '8px 11px',
                    borderRadius: '9px',
                    border: '1px dashed #09090B',
                    background: '#F8F5F0',
                    color: '#09090B',
                    fontSize: '11.5px',
                    fontWeight: 700,
                    cursor: 'pointer',
                  }}
                >
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
                    <Sparkles size={13} color="#09090B" /> Admin: admin@gmail.com / admin@123
                  </span>
                  <strong>Open Admin →</strong>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIdentifier('meera.kapoor@example.com');
                    setPassword('Admin@123');
                  }}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '7px 11px',
                    borderRadius: '9px',
                    border: '1px dashed #cbd5e1',
                    background: '#ffffff',
                    color: '#334155',
                    fontSize: '11px',
                    fontWeight: 600,
                    cursor: 'pointer',
                  }}
                >
                  <span>Customer Demo: meera.kapoor@example.com</span>
                  <strong>Fill →</strong>
                </button>
              </div>
            )}

            {error && (
              <div style={{ padding: '8px 11px', borderRadius: '8px', background: '#fef2f2', border: '1px solid #fecaca', color: '#b91c1c', fontSize: '12px', fontWeight: 600 }}>
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              style={{
                padding: '11px',
                borderRadius: '10px',
                border: 'none',
                background: '#09090B',
                color: '#ffffff',
                fontWeight: 700,
                fontSize: '13.5px',
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '6px',
              }}
            >
              {loading ? 'Please wait...' : mode === 'login' ? 'Sign In' : `Create ${accountType === 'admin' ? 'Admin' : 'Customer'} Account`}
              <ArrowRight size={15} />
            </button>
          </form>

          {Boolean(process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID) &&
            process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID !== 'placeholder-google-client-id' && (
              <div style={{ marginTop: '14px', paddingTop: '14px', borderTop: '1px solid #f1f5f9', display: 'flex', justifyContent: 'center' }}>
                <GoogleLogin
                  onSuccess={async (cred) => {
                    if (!cred.credential) return;
                    try {
                      const res = await authService.googleLogin('customer', cred.credential);
                      onAuthenticated({
                        accessToken: res.data.accessToken,
                        refreshToken: res.data.refreshToken,
                        user: res.data.user,
                      });
                      onClose();
                      router.push('/customer');
                    } catch (err: any) {
                      setError(err?.message || 'Google login failed');
                    }
                  }}
                  onError={() => setError('Google login cancelled')}
                />
              </div>
            )}
        </div>
      </div>
    </div>
  );
}

