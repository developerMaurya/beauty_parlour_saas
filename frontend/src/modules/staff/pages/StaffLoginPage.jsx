/**
 * @file StaffLoginPage.jsx
 * @description Dedicated Staff Authentication Screen with Email & Password Only (No Salon/Tenant ID input required).
 * Supports automatic tenant resolution, dynamic vertical routing (Parlour, Event, Plotting, Software), and 1-click test credentials.
 * @module frontend/src/modules/staff/pages/StaffLoginPage
 */

import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { GoogleLogin } from '@react-oauth/google';
import { jwtDecode } from 'jwt-decode';
import { Eye, EyeOff, Database, Check, Sparkles, ShieldCheck } from 'lucide-react';
import { useStaff } from '../../../context/StaffContext.jsx';

export default function StaffLoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [selectedDemo, setSelectedDemo] = useState(null);

  const { login, loginWithGoogle } = useStaff();
  const navigate = useNavigate();

  const handleGoogleSuccess = async (credentialResponse) => {
    try {
      if (!credentialResponse?.credential) return;
      const decoded = jwtDecode(credentialResponse.credential);
      setIsSubmitting(true);
      const res = await loginWithGoogle({
        email: decoded.email,
        name: decoded.name || decoded.given_name || decoded.email.split('@')[0],
        picture: decoded.picture || '',
        googleId: decoded.sub,
      });
      setIsSubmitting(false);

      if (res?.success) {
        const biz = (res.data?.user?.targetBusiness || 'PARLOUR').toUpperCase();
        if (biz === 'EVENTS') navigate('/staff/event-dashboard');
        else if (biz === 'PLOTTING') navigate('/staff/plotting-dashboard');
        else if (biz === 'SOFTWARE') navigate('/staff/software-dashboard');
        else navigate('/staff/dashboard');
      }
    } catch (err) {
      setIsSubmitting(false);
      setErrorMsg('Google login failed for staff: ' + err.message);
    }
  };

  // 2 Core Business Verticals: Parlour Staff & Software Hub Staff
  const demoAccounts = [
    {
      id: 'PARLOUR',
      label: 'Golden Beauty Parlour Staff',
      sublabel: 'Appointments, Salon POS, Services & Academy Students',
      emoji: '💄',
      email: 'staff@blossom.com',
      password: 'Staff@123',
      color: '#831843',
      route: '/staff/dashboard',
    },
    {
      id: 'SOFTWARE',
      label: 'RB Software Hub Developer',
      sublabel: 'Sprint Tasks, Tech Interns & Training, Attendance',
      emoji: '💻',
      email: 'aman.dev@kashiservice.com',
      password: 'Staff@123',
      color: '#3a034e',
      route: '/staff/software-dashboard',
    },
  ];

  const handleSelectDemo = (acc) => {
    setEmail(acc.email);
    setPassword(acc.password);
    setSelectedDemo(acc.id);
    setErrorMsg('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    if (!email || !password) {
      setErrorMsg('Please enter both your email address and password');
      return;
    }

    setIsSubmitting(true);
    const res = await login({ email, password });
    setIsSubmitting(false);

    if (res.success) {
      const biz = (res.data?.user?.targetBusiness || 'PARLOUR').toUpperCase();
      if (biz === 'SOFTWARE') {
        navigate('/staff/software-dashboard');
      } else {
        navigate('/staff/dashboard');
      }
    } else {
      setErrorMsg(res.message || 'Staff login failed. Please verify credentials.');
    }
  };

  return (
    <div
      style={{
        minHeight: '100vh',
        background: 'radial-gradient(ellipse at top, #fdf4ff 0%, #fffdfa 60%, #f8fafc 100%)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 'clamp(16px, 4vw, 28px) 16px',
        color: '#1f0728',
        fontFamily: 'Inter, system-ui, sans-serif',
      }}
    >
      <div
        style={{
          width: '100%',
          maxWidth: '450px',
          background: '#ffffff',
          border: '1px solid #f1e4f3',
          borderRadius: '20px',
          padding: 'clamp(22px, 4vw, 34px) clamp(18px, 4vw, 30px)',
          boxShadow: '0 20px 50px -12px rgba(58, 3, 78, 0.12)',
          boxSizing: 'border-box',
        }}
      >
        {/* Brand Header */}
        <div style={{ textAlign: 'center', marginBottom: '20px' }}>
          <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '12px' }}>
            <img
              src="/kashi-logo.png"
              alt="Kashi Service Logo"
              style={{
                maxHeight: '62px',
                maxWidth: '230px',
                objectFit: 'contain',
                display: 'block',
              }}
            />
          </div>
          <h1 style={{ fontSize: 'clamp(1.25rem, 3vw, 1.5rem)', fontWeight: '900', margin: '0 0 5px', letterSpacing: '-0.02em', color: '#3a034e' }}>
            Staff & Employee Portal
          </h1>
          <p style={{ fontSize: '13px', color: '#6b5b76', margin: 0 }}>
            Sign in with your credentials to access your staff workspace
          </p>
        </div>

        {/* 1-Click Demo Accounts by Business Vertical */}
        <div
          style={{
            marginBottom: '18px',
            padding: '12px',
            background: '#fffdfa',
            border: '1px solid #f1e4f3',
            borderRadius: '14px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
            <span style={{ fontSize: '11px', fontWeight: '800', textTransform: 'uppercase', letterSpacing: '0.5px', color: '#831843' }}>
              Quick Staff Role Fill
            </span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {demoAccounts.map((acc) => {
              const isSelected = selectedDemo === acc.id;
              return (
                <button
                  key={acc.id}
                  type="button"
                  onClick={() => handleSelectDemo(acc)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px',
                    padding: '10px 12px',
                    borderRadius: '11px',
                    border: isSelected ? `1.5px solid ${acc.color}` : '1px solid #f1e4f3',
                    background: isSelected ? '#fdf4ff' : '#ffffff',
                    color: '#1f0728',
                    cursor: 'pointer',
                    textAlign: 'left',
                    boxShadow: isSelected ? '0 4px 12px rgba(58, 3, 78, 0.08)' : 'none',
                    transition: 'all 0.15s ease',
                  }}
                >
                  <span style={{ fontSize: '22px' }}>{acc.emoji}</span>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: '13px', fontWeight: '800', color: isSelected ? acc.color : '#1f0728' }}>{acc.label}</div>
                    <div style={{ fontSize: '11px', color: '#6b5b76', marginTop: '1px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{acc.sublabel}</div>
                  </div>
                  {isSelected && (
                    <span style={{ fontSize: '10.5px', fontWeight: '800', color: '#ffffff', background: acc.color, padding: '2px 8px', borderRadius: '999px', flexShrink: 0 }}>
                      Selected
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {errorMsg && (
          <div
            style={{
              background: '#fef2f2',
              border: '1px solid #fecaca',
              color: '#b91c1c',
              padding: '12px 14px',
              borderRadius: '8px',
              fontSize: '13px',
              marginBottom: '20px',
            }}
          >
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          {/* Email Address Only */}
          <div style={{ marginBottom: '16px' }}>
            <label style={{ display: 'block', fontSize: '12px', fontWeight: '700', color: '#334155', marginBottom: '6px' }}>
              Staff Email Address
            </label>
            <input
              type="email"
              placeholder="e.g. staff@blossom.com"
              required
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                setSelectedDemo(null);
              }}
              style={{
                width: '100%',
                padding: '11px 14px',
                background: '#f8fafc',
                border: '1px solid #cbd5e1',
                borderRadius: '8px',
                color: '#0f172a',
                fontSize: '14px',
                boxSizing: 'border-box',
                outline: 'none',
              }}
            />
          </div>

          {/* Password */}
          <div style={{ marginBottom: '24px' }}>
            <label style={{ display: 'block', fontSize: '12px', fontWeight: '700', color: '#334155', marginBottom: '6px' }}>
              Password
            </label>
            <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
              <input
                type={showPassword ? 'text' : 'password'}
                placeholder="••••••••"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                style={{
                  width: '100%',
                  padding: '11px 40px 11px 14px',
                  background: '#f8fafc',
                  border: '1px solid #cbd5e1',
                  borderRadius: '8px',
                  color: '#0f172a',
                  fontSize: '14px',
                  boxSizing: 'border-box',
                  outline: 'none',
                }}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                style={{
                  position: 'absolute',
                  right: '12px',
                  background: 'transparent',
                  border: 'none',
                  color: '#64748b',
                  cursor: 'pointer',
                  padding: '4px',
                }}
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            style={{
              width: '100%',
              padding: '13px',
              background: 'linear-gradient(135deg, #3a034e 0%, #831843 60%, #be185d 100%)',
              border: 'none',
              borderRadius: '10px',
              color: '#fff',
              fontSize: '14px',
              fontWeight: '800',
              cursor: isSubmitting ? 'not-allowed' : 'pointer',
              opacity: isSubmitting ? 0.7 : 1,
              boxShadow: '0 8px 20px rgba(131, 24, 67, 0.28)',
              transition: 'opacity 0.2s ease',
            }}
          >
            {isSubmitting ? 'Authenticating...' : 'Sign In to Staff Portal'}
          </button>
        </form>

        {/* OR Divider & Google Staff Sign-In */}
        <div style={{ display: 'flex', alignItems: 'center', margin: '18px 0 14px', color: '#94a3b8', fontSize: '11px', fontWeight: 700, textTransform: 'uppercase' }}>
          <div style={{ flex: 1, height: '1px', background: '#f1e4f3' }} />
          <span style={{ padding: '0 10px' }}>or continue with</span>
          <div style={{ flex: 1, height: '1px', background: '#f1e4f3' }} />
        </div>

        <div style={{ display: 'flex', justifyContent: 'center' }}>
          <GoogleLogin
            onSuccess={handleGoogleSuccess}
            onError={() => setErrorMsg('Google Sign-In was cancelled')}
            shape="pill"
            text="continue_with"
            width="280"
          />
        </div>

        <div style={{ marginTop: '18px', textAlign: 'center', fontSize: '12px', color: '#6b5b76' }}>
          Switch portal:&nbsp;
          <a href="/admin/login" style={{ color: '#831843', fontWeight: 700, textDecoration: 'underline', marginRight: '8px' }}>Admin</a>|
          <a href="/student/login" style={{ color: '#831843', fontWeight: 700, textDecoration: 'underline', margin: '0 8px' }}>Academy</a>|
          <a href="/customer/login" style={{ color: '#831843', fontWeight: 700, textDecoration: 'underline', marginLeft: '8px' }}>Customer</a>
        </div>
      </div>
    </div>
  );
}
