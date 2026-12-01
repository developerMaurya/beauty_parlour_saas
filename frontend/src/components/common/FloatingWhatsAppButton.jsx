/**
 * @file FloatingWhatsAppButton.jsx
 * @description Sleek global floating WhatsApp button with authentic WhatsApp SVG emblem
 * displayed across customer-facing Kashi Service pages.
 * @module frontend/src/components/common/FloatingWhatsAppButton
 */

import React from 'react';
import { useLocation } from 'react-router-dom';

export default function FloatingWhatsAppButton() {
  const { pathname } = useLocation();

  // Hide inside internal workspace portals (Admin, Staff, Student)
  const isInternalWorkspace =
    pathname.startsWith('/admin') ||
    pathname.startsWith('/staff') ||
    pathname.startsWith('/student') ||
    pathname.startsWith('/superadmin') ||
    pathname.startsWith('/portal-suspended');

  if (isInternalWorkspace) {
    return null;
  }

  const whatsappUrl =
    'https://wa.me/917651972973?text=Hello%20Kashi%20Service%2C%20I%20would%20like%20to%20inquire%20about%20your%20services.';

  return (
    <a
      href={whatsappUrl}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat on WhatsApp"
      title="Chat with Kashi Service on WhatsApp"
      style={{
        position: 'fixed',
        bottom: 'clamp(16px, 3vw, 26px)',
        right: 'clamp(16px, 3vw, 26px)',
        zIndex: 900,
        display: 'inline-flex',
        alignItems: 'center',
        gap: '9px',
        padding: '10px 16px 10px 12px',
        borderRadius: '999px',
        background: 'linear-gradient(135deg, #25D366 0%, #128C7E 100%)',
        color: '#ffffff',
        textDecoration: 'none',
        fontWeight: 800,
        fontSize: '13px',
        boxShadow: '0 10px 28px rgba(18, 140, 126, 0.36), 0 0 0 4px rgba(37, 211, 102, 0.16)',
        transition: 'transform 0.2s ease, box-shadow 0.2s ease',
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.transform = 'translateY(-3px) scale(1.03)';
        e.currentTarget.style.boxShadow =
          '0 14px 34px rgba(18, 140, 126, 0.45), 0 0 0 5px rgba(37, 211, 102, 0.24)';
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.transform = 'translateY(0) scale(1)';
        e.currentTarget.style.boxShadow =
          '0 10px 28px rgba(18, 140, 126, 0.36), 0 0 0 4px rgba(37, 211, 102, 0.16)';
      }}
    >
      {/* Authentic WhatsApp Logo SVG */}
      <svg
        width="24"
        height="24"
        viewBox="0 0 32 32"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        style={{ flexShrink: 0, display: 'block' }}
      >
        <path
          fillRule="evenodd"
          clipRule="evenodd"
          d="M16 3C8.82 3 3 8.82 3 16c0 2.31.61 4.56 1.77 6.55L3 29l6.63-1.74A12.93 12.93 0 0016 29c7.18 0 13-5.82 13-13S23.18 3 16 3zm0 23.62c-2.06 0-4.08-.56-5.84-1.61l-.42-.25-3.93 1.03 1.05-3.83-.27-.44A10.58 10.58 0 015.38 16C5.38 10.14 10.14 5.38 16 5.38c5.86 0 10.62 4.76 10.62 10.62 0 5.86-4.76 10.62-10.62 10.62zm5.82-7.95c-.32-.16-1.89-.93-2.18-1.04-.29-.11-.5-.16-.72.16-.21.32-.82 1.04-1.01 1.25-.19.21-.37.24-.69.08-.32-.16-1.35-.5-2.57-1.59-.95-.85-1.59-1.9-1.78-2.22-.19-.32-.02-.49.14-.65.14-.14.32-.37.48-.56.16-.19.21-.32.32-.53.11-.21.05-.4-.03-.56-.08-.16-.72-1.73-.98-2.37-.26-.62-.52-.54-.72-.55h-.61c-.21 0-.56.08-.85.4-.29.32-1.12 1.09-1.12 2.66 0 1.57 1.15 3.09 1.31 3.3.16.21 2.26 3.45 5.47 4.84.76.33 1.36.53 1.82.68.77.24 1.46.21 2.01.13.61-.09 1.89-.77 2.15-1.52.27-.75.27-1.39.19-1.52-.08-.13-.29-.21-.61-.37z"
          fill="#FFFFFF"
        />
      </svg>
      <span className="hide-on-xs" style={{ whiteSpace: 'nowrap', letterSpacing: '0.01em' }}>
        WhatsApp
      </span>
    </a>
  );
}
