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

export interface LoginTabOption {
  id: string;
  label: string;
  shortLabel: string;
  verticalCode: string;
  badge: string;
  description: string;
  demoEmail: string;
  demoPassword?: string;
  accentGradient: string;
  redirectTo?: string;
  highlights: string[];
}

export interface PortalLoginConfig {
  portal: 'admin' | 'student' | 'customer' | 'superadmin';
  portalBadge: string;
  title: string;
  subtitle: string;
  heroGradient: string;
  allowGoogle?: boolean;
  allowRegister?: boolean;
  prefillCredentials?: boolean;
  autoLoginOnDemoFill?: boolean;
  tabs?: LoginTabOption[];
  singleDemo?: {
    label: string;
    email: string;
    password?: string;
    highlights: string[];
    redirectTo?: string;
  };
}

export function PortalLoginShell({ config }: { config: PortalLoginConfig }) {
  const router = useRouter();
  const { user, ready, setSession } = useAuth();
  const hasTabs = Boolean(config.tabs && config.tabs.length > 0);
  const [activeTabId, setActiveTabId] = useState(config.tabs?.[0]?.id || '');

  const currentTab = hasTabs
    ? config.tabs!.find((t) => t.id === activeTabId) || config.tabs![0]
    : null;

  const [identifier, setIdentifier] = useState(
    currentTab?.demoEmail || config.singleDemo?.email || '',
  );
  const [password, setPassword] = useState(
    config.prefillCredentials
      ? currentTab?.demoPassword || config.singleDemo?.password || ''
      : '',
  );
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const [regName, setRegName] = useState('');
  const [regPhone, setRegPhone] = useState('');
  const [regRole, setRegRole] = useState<'admin' | 'customer'>('admin');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  function switchTab(tab: LoginTabOption) {
    setActiveTabId(tab.id);
    setIdentifier(tab.demoEmail);
    setPassword(config.prefillCredentials ? tab.demoPassword || '' : '');
    setError('');
  }

  function switchAuthMode(nextMode: 'login' | 'register') {
    setAuthMode(nextMode);
    setError('');
    if (nextMode === 'register') {
      setIdentifier('');
      setPassword('');
    } else {
      setIdentifier(currentTab?.demoEmail || config.singleDemo?.email || '');
      setPassword(
        config.prefillCredentials
          ? currentTab?.demoPassword || config.singleDemo?.password || ''
          : '',
      );
    }
  }

  async function fillDemoCredentials() {
    const email = currentTab?.demoEmail || config.singleDemo?.email || '';
    const pwd = currentTab?.demoPassword || config.singleDemo?.password || 'Admin@123';
    setIdentifier(email);
    setPassword(pwd);
    setError('');
    if (!config.autoLoginOnDemoFill || !email) return;

    setLoading(true);
    try {
      const payload = {
        email: email.trim(),
        password: pwd,
        ...(currentTab ? { vertical: currentTab.verticalCode } : {}),
      };
      const res = await authService.login(config.portal, payload);
      if (!res?.data?.accessToken || !res?.data?.user) {
        throw new Error(res?.message || 'Invalid login credentials');
      }
      setSession({
        accessToken: res.data.accessToken,
        refreshToken: res.data.refreshToken,
        user: res.data.user,
      });
      const target =
        currentTab?.redirectTo ||
        config.singleDemo?.redirectTo ||
        resolvePortalHome(res.data.user);
      router.push(target);
    } catch (err: any) {
      setError(err?.message || 'Authentication failed. Check credentials and try again.');
    } finally {
      setLoading(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      if (authMode === 'register' && config.allowRegister) {
        if (!regName.trim() || !identifier.trim() || !password) {
          throw new Error('Full Name, Email and Password are required');
        }
        const res =
          regRole === 'customer'
            ? await authService.registerCustomer({
                name: regName.trim(),
                phone: regPhone.trim() || `9${Date.now().toString().slice(-9)}`,
                email: identifier.trim(),
                password,
              })
            : await authService.registerAdmin({
                name: regName.trim(),
                phone: regPhone.trim(),
                email: identifier.trim(),
                password,
              });
        if (!res?.data?.accessToken || !res?.data?.user) {
          throw new Error(res?.message || 'Account creation failed');
        }
        setSession({
          accessToken: res.data.accessToken,
          refreshToken: res.data.refreshToken,
          user: res.data.user,
        });
        router.push(resolvePortalHome(res.data.user));
        return;
      }

      const trimmed = identifier.trim();
      const payload = {
        ...(trimmed.includes('@')
          ? { email: trimmed }
          : { username: trimmed, phone: trimmed, identifier: trimmed }),
        password,
        ...(currentTab ? { vertical: currentTab.verticalCode } : {}),
      };
      const res = await authService.login(config.portal, payload);
      if (!res?.data?.accessToken || !res?.data?.user) {
        throw new Error(res?.message || 'Invalid login credentials');
      }
      setSession({
        accessToken: res.data.accessToken,
        refreshToken: res.data.refreshToken,
        user: res.data.user,
      });
      const target =
        currentTab?.redirectTo ||
        config.singleDemo?.redirectTo ||
        resolvePortalHome(res.data.user);
      router.push(target);
    } catch (err: any) {
      setError(err?.message || 'Authentication failed. Check credentials and try again.');
    } finally {
      setLoading(false);
    }
  }

  const hasRealGoogleClient =
    Boolean(process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID) &&
    process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID !== 'placeholder-google-client-id';

  const alreadyPortalSignedIn =
    ready &&
    user &&
    ((config.portal === 'admin' &&
      (String(user.userType || '').toUpperCase() === 'ADMIN' ||
        ['TENANT_ADMIN', 'ADMIN', 'OWNER', 'BRANCH_MANAGER', 'MANAGER'].includes(String(user.role || '').toUpperCase()))) ||
      (config.portal === 'student' && (String(user.userType || '').toUpperCase() === 'STUDENT' || String(user.role || '').toUpperCase() === 'STUDENT')) ||
      (config.portal === 'superadmin' && String(user.role || '').toUpperCase() === 'SUPERADMIN'));

  const highlights = currentTab?.highlights || config.singleDemo?.highlights || [];
  const demoLabel = currentTab ? `${currentTab.shortLabel} Test Account` : config.singleDemo?.label;
  const activeGradient =
    currentTab?.accentGradient ||
    config.heroGradient ||
    'linear-gradient(145deg, #09090B 0%, #09090B 60%, #09090B 100%)';

  return (
    <div
      style={{
        minHeight: 'calc(100vh - 64px)',
        display: 'flex',
        alignItems: 'center',
        padding: 'clamp(1rem, 3vw, 2.25rem) 0 clamp(5.5rem, 6vw, 2.5rem)',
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
          {/* Left Showcase Panel */}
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
                  gap: '0.75rem',
                  marginBottom: '1.4rem',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', background: '#ffffff', padding: '5px 10px', borderRadius: '10px' }}>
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
                  {config.portalBadge}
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
                {currentTab ? currentTab.label : config.title}
              </h1>
              <p
                style={{
                  margin: 0,
                  fontSize: '0.92rem',
                  lineHeight: 1.55,
                  color: 'rgba(255,255,255,0.86)',
                }}
              >
                {currentTab ? currentTab.description : config.subtitle}
              </p>

              {highlights.length > 0 && (
                <div
                  style={{
                    marginTop: '1.5rem',
                    display: 'grid',
                    gap: '0.65rem',
                  }}
                >
                  {highlights.map((item) => (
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
              )}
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
              <div style={{ display: 'flex', gap: '0.9rem', color: 'rgba(255,255,255,0.8)' }}>
                {config.portal !== 'admin' && <Link href="/admin/login">Admin</Link>}
                {config.portal !== 'student' && <Link href="/student/login">Student</Link>}
              </div>
            </div>
          </div>

          {/* Right Sign-In Form */}
          <div
            style={{
              padding: 'clamp(1.75rem, 3.5vw, 2.75rem)',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center',
            }}
          >
            <div style={{ marginBottom: '1.25rem' }}>
              {alreadyPortalSignedIn && (
                <div
                  style={{
                    marginBottom: '1rem',
                    padding: '10px 13px',
                    borderRadius: '12px',
                    background: '#ECFDF5',
                    border: '1px solid #A7F3D0',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '8px',
                    fontSize: '12px',
                    color: '#065F46',
                    fontWeight: 700,
                  }}
                >
                  <span>Active session: {user?.name || user?.email}</span>
                  <button
                    type="button"
                    onClick={() => router.replace(resolvePortalHome(user))}
                    style={{
                      padding: '6px 11px',
                      borderRadius: '8px',
                      border: 'none',
                      background: '#047857',
                      color: '#fff',
                      fontWeight: 800,
                      fontSize: '11.5px',
                      cursor: 'pointer',
                    }}
                  >
                    Open Dashboard →
                  </button>
                </div>
              )}
              <span
                style={{
                  fontSize: '11px',
                  fontWeight: 700,
                  textTransform: 'uppercase',
                  letterSpacing: '0.08em',
                  color: '#18181B',
                }}
              >
                Authenticated Workspace
              </span>
              <h2
                style={{
                  margin: '0.25rem 0 0.25rem',
                  fontSize: '1.45rem',
                  fontWeight: 700,
                  color: '#1F2937',
                  letterSpacing: '-0.015em',
                }}
              >
                {authMode === 'register' ? 'Create New Account' : 'Sign In to Your Account'}
              </h2>
              <p style={{ margin: 0, fontSize: '0.84rem', color: '#6B7280' }}>
                {authMode === 'register'
                  ? 'Register a new account and open your workspace dashboard immediately.'
                  : 'Enter your registered email or mobile number and password.'}
              </p>
            </div>

            {config.allowRegister && (
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: '1fr 1fr',
                  gap: '8px',
                  padding: '5px',
                  background: '#F8F5F0',
                  border: '1px solid #E5E7EB',
                  borderRadius: '14px',
                  marginBottom: '1.15rem',
                }}
              >
                <button
                  type="button"
                  onClick={() => switchAuthMode('login')}
                  style={{
                    padding: '9px 12px',
                    borderRadius: '10px',
                    border: authMode === 'login' ? '1px solid #E5E7EB' : 'none',
                    background: authMode === 'login' ? '#ffffff' : 'transparent',
                    boxShadow: authMode === 'login' ? '0 2px 10px rgba(9, 9, 11, 0.08)' : 'none',
                    color: authMode === 'login' ? '#09090B' : '#6B7280',
                    fontWeight: authMode === 'login' ? 700 : 600,
                    fontSize: '13px',
                    cursor: 'pointer',
                  }}
                >
                  Sign In
                </button>
                <button
                  type="button"
                  onClick={() => switchAuthMode('register')}
                  style={{
                    padding: '9px 12px',
                    borderRadius: '10px',
                    border: authMode === 'register' ? '1px solid #E5E7EB' : 'none',
                    background: authMode === 'register' ? '#ffffff' : 'transparent',
                    boxShadow: authMode === 'register' ? '0 2px 10px rgba(9, 9, 11, 0.08)' : 'none',
                    color: authMode === 'register' ? '#09090B' : '#6B7280',
                    fontWeight: authMode === 'register' ? 700 : 600,
                    fontSize: '13px',
                    cursor: 'pointer',
                  }}
                >
                  Create Account
                </button>
              </div>
            )}

            {hasTabs && config.tabs && (
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: `repeat(${config.tabs.length}, minmax(0, 1fr))`,
                  gap: '8px',
                  padding: '5px',
                  background: '#F8F5F0',
                  border: '1px solid #E5E7EB',
                  borderRadius: '14px',
                  marginBottom: '1.25rem',
                }}
              >
                {config.tabs.map((tab) => {
                  const selected = tab.id === currentTab?.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => switchTab(tab)}
                      style={{
                        padding: '10px 12px',
                        borderRadius: '10px',
                        border: selected ? '1px solid #E5E7EB' : 'none',
                        background: selected ? '#ffffff' : 'transparent',
                        boxShadow: selected ? '0 2px 10px rgba(9, 9, 11, 0.08)' : 'none',
                        color: selected ? '#09090B' : '#6B7280',
                        fontWeight: selected ? 700 : 600,
                        fontSize: '13px',
                        cursor: 'pointer',
                        transition: 'all 0.15s ease',
                      }}
                    >
                      {tab.shortLabel}
                    </button>
                  );
                })}
              </div>
            )}

            <form onSubmit={handleSubmit} style={{ display: 'grid', gap: '1rem' }}>
              {authMode === 'register' && config.allowRegister && (
                <>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                    {(['admin', 'customer'] as const).map((r) => (
                      <button
                        key={r}
                        type="button"
                        onClick={() => setRegRole(r)}
                        style={{
                          padding: '8px 10px',
                          borderRadius: '10px',
                          border: regRole === r ? '1px solid #09090B' : '1px solid #cbd5e1',
                          background: regRole === r ? '#09090B' : '#f8fafc',
                          color: regRole === r ? '#ffffff' : '#334155',
                          fontSize: '12px',
                          fontWeight: 700,
                          cursor: 'pointer',
                        }}
                      >
                        {r === 'admin' ? 'Admin Account' : 'Customer Account'}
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
                        value={regName}
                        onChange={(e) => setRegName(e.target.value)}
                        placeholder="e.g. Rajesh Verma"
                        style={{
                          width: '100%',
                          padding: '11px 14px 11px 40px',
                          borderRadius: '12px',
                          border: '1px solid #cbd5e1',
                          background: '#f8fafc',
                          fontSize: '14px',
                          color: '#0f172a',
                          outline: 'none',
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
                        value={regPhone}
                        onChange={(e) => setRegPhone(e.target.value)}
                        placeholder="10-digit mobile number"
                        style={{
                          width: '100%',
                          padding: '11px 14px 11px 40px',
                          borderRadius: '12px',
                          border: '1px solid #cbd5e1',
                          background: '#f8fafc',
                          fontSize: '14px',
                          color: '#0f172a',
                          outline: 'none',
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
                  {authMode === 'register' ? 'Email Address' : 'Email, Username or Phone'}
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
                    required
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    placeholder="e.g. name@domain.com"
                    style={{
                      width: '100%',
                      padding: '11px 14px 11px 40px',
                      borderRadius: '12px',
                      border: '1px solid #cbd5e1',
                      background: '#f8fafc',
                      fontSize: '14px',
                      color: '#0f172a',
                      outline: 'none',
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
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    style={{
                      width: '100%',
                      padding: '11px 42px 11px 40px',
                      borderRadius: '12px',
                      border: '1px solid #cbd5e1',
                      background: '#f8fafc',
                      fontSize: '14px',
                      color: '#0f172a',
                      outline: 'none',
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

              {authMode === 'login' && demoLabel && (
                <button
                  type="button"
                  onClick={fillDemoCredentials}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '0.5rem',
                    padding: '10px 13px',
                    borderRadius: '12px',
                    border: '1px dashed #d4b887',
                    background: '#FAFAFA',
                    color: '#09090B',
                    fontSize: '12.5px',
                    fontWeight: 600,
                    cursor: 'pointer',
                    textAlign: 'left',
                  }}
                >
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                    <Sparkles size={14} color="#18181B" />
                    <span>
                      {demoLabel}: <code style={{ fontWeight: 700 }}>{currentTab?.demoEmail || config.singleDemo?.email}</code>
                      {(currentTab?.demoPassword || config.singleDemo?.password) && (
                        <>
                          {' '}
                          • Password: <code style={{ fontWeight: 700 }}>{currentTab?.demoPassword || config.singleDemo?.password}</code>
                        </>
                      )}
                    </span>
                  </span>
                  <span style={{ fontWeight: 700, whiteSpace: 'nowrap' }}>
                    {config.autoLoginOnDemoFill ? 'Fill & Open Dashboard →' : 'Fill Test →'}
                  </span>
                </button>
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
                  ? authMode === 'register'
                    ? 'Creating Account...'
                    : 'Signing in...'
                  : authMode === 'register'
                    ? `Create ${regRole === 'admin' ? 'Admin' : 'Customer'} Account`
                    : 'Sign In Securely'}
                <ArrowRight size={16} />
              </button>
            </form>

            {config.allowGoogle && config.portal !== 'superadmin' && hasRealGoogleClient && (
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
                  Or continue with Google OAuth
                </span>
                <GoogleLogin
                  onSuccess={async (cred) => {
                    if (!cred.credential) return;
                    setError('');
                    try {
                      const gPortal = config.portal as 'admin' | 'student' | 'customer';
                      const res = await authService.googleLogin(gPortal, cred.credential);
                      if (!res?.data?.accessToken || !res?.data?.user) {
                        throw new Error('Google login failed');
                      }
                      setSession({
                        accessToken: res.data.accessToken,
                        refreshToken: res.data.refreshToken,
                        user: res.data.user,
                      });
                      const target =
                        currentTab?.redirectTo ||
                        config.singleDemo?.redirectTo ||
                        resolvePortalHome(res.data.user);
                      router.push(target);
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

