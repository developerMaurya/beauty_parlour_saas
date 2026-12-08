'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { GoogleLogin } from '@react-oauth/google';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  Lock,
  Mail,
  Phone,
  Sparkles,
  User,
} from 'lucide-react';
import { authService } from '@/services/apiServices';
import { useAuth } from '@/components/Providers';
import { resolvePortalHome } from '@/lib/auth';

export function LoginPortalClient() {
  const router = useRouter();
  const { setSession } = useAuth();
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [accountType, setAccountType] = useState<'customer' | 'admin'>('customer');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [identifier, setIdentifier] = useState('admin@gmail.com');
  const [password, setPassword] = useState('admin@123');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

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
          throw new Error(res?.message || 'Invalid credentials');
        }
        setSession({
          accessToken: res.data.accessToken,
          refreshToken: res.data.refreshToken,
          user: res.data.user,
        });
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
          throw new Error(res?.message || 'Registration failed');
        }
        setSession({
          accessToken: res.data.accessToken,
          refreshToken: res.data.refreshToken,
          user: res.data.user,
        });
        router.push(resolvePortalHome(res.data.user));
      }
    } catch (err: any) {
      setError(err?.message || 'Authentication failed. Check your details and try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div
      style={{
        minHeight: 'calc(100vh - 64px)',
        display: 'flex',
        alignItems: 'center',
        padding: 'clamp(1.25rem, 3vw, 2.5rem) 0',
        background:
          'radial-gradient(circle at 12% 18%, rgba(24,24,27,0.09), transparent 38%), radial-gradient(circle at 88% 82%, rgba(9,9,11,0.07), transparent 42%), #F8F5F0',
      }}
    >
      <div className="kashi-container">
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 340px), 1fr))',
            gap: 'clamp(1rem, 2.5vw, 2rem)',
            alignItems: 'stretch',
            background: '#ffffff',
            borderRadius: '22px',
            border: '1px solid #E5E7EB',
            boxShadow: '0 20px 50px rgba(9, 9, 11, 0.08)',
            overflow: 'hidden',
          }}
        >
          {/* Left Customer Showcase */}
          <div
            style={{
              background: 'linear-gradient(145deg, #09090B 0%, #09090B 62%, #09090B 100%)',
              color: '#ffffff',
              padding: 'clamp(1.5rem, 3.2vw, 2.5rem)',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              gap: '1.5rem',
            }}
          >
            <div>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  marginBottom: '1.4rem',
                }}
              >
                <div style={{ background: '#ffffff', padding: '5px 10px', borderRadius: '10px', display: 'inline-flex', alignItems: 'center' }}>
                  <img
                    src="/kashi-logo.png"
                    alt="Kashi Service"
                    style={{
                      height: '30px',
                      width: 'auto',
                      objectFit: 'contain',
                    }}
                  />
                </div>
                <span
                  style={{
                    fontSize: '11px',
                    fontWeight: 700,
                    letterSpacing: '0.08em',
                    textTransform: 'uppercase',
                    padding: '5px 11px',
                    borderRadius: '999px',
                    background: 'rgba(255,255,255,0.16)',
                    border: '1px solid rgba(255,255,255,0.28)',
                  }}
                >
                  Customer Portal
                </span>
              </div>

              <h1
                style={{
                  margin: '0 0 0.65rem',
                  fontSize: 'clamp(1.5rem, 2.6vw, 2.1rem)',
                  fontWeight: 800,
                  lineHeight: 1.18,
                  letterSpacing: '-0.02em',
                }}
              >
                Kashi Service Client Lounge
              </h1>
              <p
                style={{
                  margin: 0,
                  fontSize: '0.92rem',
                  lineHeight: 1.55,
                  color: 'rgba(255,255,255,0.88)',
                }}
              >
                View your Golden Beauty Parlour bookings, loyalty points, bridal invoices,
                event consultations, and rental/plotting updates in one place.
              </p>

              <div style={{ marginTop: '1.5rem', display: 'grid', gap: '0.65rem' }}>
                {[
                  'Track live salon appointments & home visit bookings',
                  'Download GST bills, packages & VIP loyalty credits',
                  'Instant booking confirmation at Nai Bazzar, Sarnath, Varanasi',
                ].map((item) => (
                  <div
                    key={item}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.6rem',
                      fontSize: '0.86rem',
                      color: 'rgba(255,255,255,0.92)',
                    }}
                  >
                    <CheckCircle2 size={16} color="#fcd34d" style={{ flexShrink: 0 }} />
                    <span>{item}</span>
                  </div>
                ))}
              </div>
            </div>

            <div
              style={{
                paddingTop: '1.1rem',
                borderTop: '1px solid rgba(255,255,255,0.18)',
                display: 'flex',
                flexWrap: 'wrap',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '0.75rem',
                fontSize: '12px',
              }}
            >
              <Link
                href="/"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '5px',
                  color: '#E4E4E7',
                  fontWeight: 600,
                }}
              >
                <ArrowLeft size={14} /> Back to Kashi Home
              </Link>
              <div style={{ display: 'flex', gap: '0.9rem', color: 'rgba(255,255,255,0.85)' }}>
                <Link href="/student/login">Student Login</Link>
                <Link href="/admin/login">Admin Login</Link>
              </div>
            </div>
          </div>

          {/* Right Form Card */}
          <div
            style={{
              padding: 'clamp(1.75rem, 3.5vw, 2.75rem)',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center',
            }}
          >
            <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: '1fr 1fr',
                  gap: '8px',
                  padding: '5px',
                  background: '#F8F5F0',
                  border: '1px solid #E5E7EB',
                  borderRadius: '14px',
                  marginBottom: '1.35rem',
                }}
              >
                <button
                  type="button"
                  onClick={() => {
                    setMode('login');
                    setIdentifier('admin@gmail.com');
                    setPassword('admin@123');
                    setError('');
                  }}
                  style={{
                    padding: '10px 12px',
                    borderRadius: '10px',
                    border: mode === 'login' ? '1px solid #E5E7EB' : 'none',
                    background: mode === 'login' ? '#ffffff' : 'transparent',
                    boxShadow: mode === 'login' ? '0 2px 10px rgba(9, 9, 11, 0.08)' : 'none',
                    color: mode === 'login' ? '#09090B' : '#6B7280',
                    fontWeight: mode === 'login' ? 700 : 600,
                    fontSize: '13px',
                    cursor: 'pointer',
                  }}
                >
                  Sign In
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMode('register');
                    setIdentifier('');
                    setPassword('');
                    setError('');
                  }}
                  style={{
                    padding: '10px 12px',
                    borderRadius: '10px',
                    border: mode === 'register' ? '1px solid #E5E7EB' : 'none',
                    background: mode === 'register' ? '#ffffff' : 'transparent',
                    boxShadow: mode === 'register' ? '0 2px 10px rgba(9, 9, 11, 0.08)' : 'none',
                    color: mode === 'register' ? '#09090B' : '#6B7280',
                    fontWeight: mode === 'register' ? 700 : 600,
                    fontSize: '13px',
                    cursor: 'pointer',
                  }}
                >
                  Create Account
                </button>
              </div>

            <form onSubmit={handleSubmit} style={{ display: 'grid', gap: '0.95rem' }}>
              {mode === 'register' && (
                <>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                    {(['customer', 'admin'] as const).map((t) => (
                      <button
                        key={t}
                        type="button"
                        onClick={() => setAccountType(t)}
                        style={{
                          padding: '9px 10px',
                          borderRadius: '10px',
                          border: accountType === t ? '1px solid #09090B' : '1px solid #cbd5e1',
                          background: accountType === t ? '#09090B' : '#f8fafc',
                          color: accountType === t ? '#ffffff' : '#334155',
                          fontSize: '12px',
                          fontWeight: 700,
                          cursor: 'pointer',
                        }}
                      >
                        {t === 'customer' ? 'Customer Account' : 'Admin Account'}
                      </button>
                    ))}
                  </div>
                  <div>
                    <label
                      style={{
                        display: 'block',
                        fontSize: '12.5px',
                        fontWeight: 600,
                        color: '#334155',
                        marginBottom: '6px',
                      }}
                    >
                      Full Name
                    </label>
                    <div style={{ position: 'relative' }}>
                      <User
                        size={16}
                        style={{
                          position: 'absolute',
                          left: '13px',
                          top: '50%',
                          transform: 'translateY(-50%)',
                          color: '#94a3b8',
                        }}
                      />
                      <input
                        required
                        placeholder="Your full name"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        style={{
                          width: '100%',
                          padding: '11px 14px 11px 40px',
                          borderRadius: '12px',
                          border: '1px solid #cbd5e1',
                          background: '#f8fafc',
                          fontSize: '14px',
                        }}
                      />
                    </div>
                  </div>
                  <div>
                    <label
                      style={{
                        display: 'block',
                        fontSize: '12.5px',
                        fontWeight: 600,
                        color: '#334155',
                        marginBottom: '6px',
                      }}
                    >
                      Mobile Number
                    </label>
                    <div style={{ position: 'relative' }}>
                      <Phone
                        size={16}
                        style={{
                          position: 'absolute',
                          left: '13px',
                          top: '50%',
                          transform: 'translateY(-50%)',
                          color: '#94a3b8',
                        }}
                      />
                      <input
                        required={accountType === 'customer'}
                        placeholder="10-digit mobile number"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        style={{
                          width: '100%',
                          padding: '11px 14px 11px 40px',
                          borderRadius: '12px',
                          border: '1px solid #cbd5e1',
                          background: '#f8fafc',
                          fontSize: '14px',
                        }}
                      />
                    </div>
                  </div>
                </>
              )}

              <div>
                <label
                  style={{
                    display: 'block',
                    fontSize: '12.5px',
                    fontWeight: 600,
                    color: '#334155',
                    marginBottom: '6px',
                  }}
                >
                  {mode === 'login' ? 'Email or Mobile Number' : accountType === 'admin' ? 'Email Address' : 'Email (Optional)'}
                </label>
                <div style={{ position: 'relative' }}>
                  <Mail
                    size={16}
                    style={{
                      position: 'absolute',
                      left: '13px',
                      top: '50%',
                      transform: 'translateY(-50%)',
                      color: '#94a3b8',
                    }}
                  />
                  <input
                    required={mode === 'login' || accountType === 'admin'}
                    placeholder={mode === 'login' ? 'admin@gmail.com' : 'you@example.com'}
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    style={{
                      width: '100%',
                      padding: '11px 14px 11px 40px',
                      borderRadius: '12px',
                      border: '1px solid #cbd5e1',
                      background: '#f8fafc',
                      fontSize: '14px',
                    }}
                  />
                </div>
              </div>

              <div>
                <label
                  style={{
                    display: 'block',
                    fontSize: '12.5px',
                    fontWeight: 600,
                    color: '#334155',
                    marginBottom: '6px',
                  }}
                >
                  Password
                </label>
                <div style={{ position: 'relative' }}>
                  <Lock
                    size={16}
                    style={{
                      position: 'absolute',
                      left: '13px',
                      top: '50%',
                      transform: 'translateY(-50%)',
                      color: '#94a3b8',
                    }}
                  />
                  <input
                    required
                    type={showPassword ? 'text' : 'password'}
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    style={{
                      width: '100%',
                      padding: '11px 42px 11px 40px',
                      borderRadius: '12px',
                      border: '1px solid #cbd5e1',
                      background: '#f8fafc',
                      fontSize: '14px',
                    }}
                  />
                  <button
                    type="button"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    onClick={() => setShowPassword((prev) => !prev)}
                    style={{
                      position: 'absolute',
                      right: '11px',
                      top: '50%',
                      transform: 'translateY(-50%)',
                      border: 'none',
                      background: 'transparent',
                      color: '#64748b',
                      cursor: 'pointer',
                      padding: '4px',
                    }}
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              {mode === 'login' && (
                <div style={{ display: 'grid', gap: '8px' }}>
                  <button
                    type="button"
                    onClick={() => {
                      setIdentifier('admin@gmail.com');
                      setPassword('admin@123');
                      setError('');
                    }}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '10px 13px',
                      borderRadius: '12px',
                      border: '1px dashed #09090B',
                      background: '#F8F5F0',
                      color: '#09090B',
                      fontSize: '12.5px',
                      fontWeight: 700,
                      cursor: 'pointer',
                    }}
                  >
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                      <Sparkles size={14} color="#09090B" />
                      Admin Demo: <code>admin@gmail.com</code> • <code>admin@123</code>
                    </span>
                    <strong>Fill Admin →</strong>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setIdentifier('meera.kapoor@example.com');
                      setPassword('Admin@123');
                      setError('');
                    }}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '10px 13px',
                      borderRadius: '12px',
                      border: '1px dashed #d4b887',
                      background: '#FAFAFA',
                      color: '#09090B',
                      fontSize: '12.5px',
                      fontWeight: 600,
                      cursor: 'pointer',
                    }}
                  >
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                      <Sparkles size={14} color="#18181B" />
                      Demo VIP Customer: <code>meera.kapoor@example.com</code>
                    </span>
                    <strong>Fill Customer →</strong>
                  </button>
                </div>
              )}

            {error && (
              <div
                style={{
                  padding: '10px 13px',
                  borderRadius: '10px',
                  background: '#fef2f2',
                  border: '1px solid #fecaca',
                  color: '#b91c1c',
                  fontSize: '13px',
                  fontWeight: 600,
                }}
              >
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              style={{
                width: '100%',
                padding: '12.5px 18px',
                borderRadius: '12px',
                border: 'none',
                background: '#09090B',
                color: '#ffffff',
                fontSize: '14.5px',
                fontWeight: 700,
                cursor: loading ? 'wait' : 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px',
                boxShadow: '0 8px 20px rgba(9, 9, 11, 0.2)',
              }}
            >
                {loading
                  ? 'Please wait...'
                  : mode === 'login'
                    ? 'Sign In'
                    : `Create ${accountType === 'admin' ? 'Admin' : 'Customer'} Account`}
                <ArrowRight size={16} />
              </button>
            </form>

            {Boolean(process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID) &&
              process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID !== 'placeholder-google-client-id' && (
                <div
                  style={{
                    marginTop: '1.25rem',
                    paddingTop: '1.1rem',
                    borderTop: '1px solid #f1f5f9',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: '0.6rem',
                  }}
                >
                  <span style={{ fontSize: '12px', color: '#94a3b8' }}>
                    Or continue quickly with Google
                  </span>
                  <GoogleLogin
                    onSuccess={async (cred) => {
                      if (!cred.credential) return;
                      try {
                        const res = await authService.googleLogin('customer', cred.credential);
                        setSession({
                          accessToken: res.data.accessToken,
                          refreshToken: res.data.refreshToken,
                          user: res.data.user,
                        });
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
    </div>
  );
}
