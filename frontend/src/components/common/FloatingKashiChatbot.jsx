/**
 * @file FloatingKashiChatbot.jsx
 * @description Step-by-step Interactive IVR-Style Kashi Service Chatbot Assistant.
 * Supports:
 *   - Greeting: "How can I help you? I am Kashi Service Assistant for you."
 *   - Clicking numbered option rows OR typing numbers (1, 2, 3...) OR typing keywords/names
 *   - Multi-level step-by-step drill-down: Services -> Service Detail -> Packages/Pricing -> Website/Inquiry
 *   - About Us, Contact & Office Locator, Help & FAQ, and Guided Step-by-Step Inquiry Collection
 *   - Rich preview cards with service images and instant navigation back to Main Menu
 * @module frontend/src/components/common/FloatingKashiChatbot
 */

import React, { useState, useRef, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  Bot,
  X,
  Send,
  RotateCcw,
  Sparkles,
  ExternalLink,
  Phone,
  ArrowLeft,
  Home,
} from 'lucide-react';
import { useCustomer } from '../../context/CustomerContext.jsx';

const SERVICES_CATALOG = {
  parlour: {
    num: '1',
    id: 'parlour',
    name: 'Golden Beauty Parlour & Salon',
    shortName: 'Beauty Parlour',
    route: '/storefront',
    image: 'https://images.unsplash.com/photo-1560066984-138dadb4c035?auto=format&fit=crop&w=600&q=80',
    badge: 'Salon & Academy',
    summary:
      'Luxury Bridal & HD Makeup, Hair Botox & Keratin Spa, Herbal Gold Facials, Nail Artistry, Threading & Certified Beauty Academy in Varanasi.',
    packages: [
      '• Bridal & Pre-Bridal HD Luxury Packages (Starting ₹14,999)',
      '• Hair Cut, Layer Styling, Keratin & Moisture Spa (₹499 – ₹4,500)',
      '• French Tips, Gel Extensions & Nail Art Studio (₹999+)',
      '• Live Floor Token Queue & Slots: Morning (9 AM–1 PM), Afternoon (1 PM–5 PM), Evening (5 PM–7 PM)',
      '• Walk-in & Online Appointments + Cosmetology Courses',
    ],
  },
  events: {
    num: '2',
    id: 'events',
    name: 'Jay Gurudev Event & Management',
    shortName: 'Events & Decor',
    route: '/events',
    image: '/images/events/aadiyogi_day_stage.jpg',
    badge: 'Wedding Special',
    summary:
      'Grand Royal Wedding Stages featuring Aadiyogi Theme Stage (Mahadev + Nandi + Trishul), Royal Bridal Entry, 15ft Flower Arch Tunnel, Dry Ice Fog & Cold Pyro.',
    packages: [
      '• Signature Aadiyogi Theme Stage Setup (Complete Mandap & Lighting)',
      '• 15-Ft Illuminated Flower Arch Bridal Entry Tunnel',
      '• Heavy Dry Ice Cloud Floor + Safe Cold Pyro Cracker Effects',
      '• Full Haldi, Mehendi, Sangeet & Reception Lawn Decor',
      '• Direct Event Helpline: +91 76519 72973 (Bhaisodi, Sarnath, Varanasi)',
    ],
  },
  plotting: {
    num: '3',
    id: 'plotting',
    name: 'Real Estate Plotting & Colonies',
    shortName: 'Real Estate Plots',
    route: '/plotting',
    image: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=600&q=80',
    badge: 'RERA Verified',
    summary:
      'Clear-title Residential, Commercial Highway & Farmhouse Plots across Varanasi, Sarnath & Ring Road Corridors with immediate registry & 143 documents.',
    packages: [
      '• Residential Township Plots (1,000–1,500 sq.ft) — Starting ₹15,00,000',
      '• Commercial Ring Road Highway Plots (2,200–3,500 sq.ft) — Starting ₹35,00,000',
      '• Bhaisodi Riverfront Farmhouse Plots (4,500–6,000 sq.ft) — Starting ₹22,00,000',
      '• 40-Ft Blacktop Roads, Bank Loan Support & Free Cab Site Visit',
      '• Dedicated Legal (RERA/Dakhil-Kharij), Civil & Property Advisory Team',
    ],
  },
  rent: {
    num: '4',
    id: 'rent',
    name: 'Office & Commercial Godam Rent',
    shortName: 'Office & Godam',
    route: '/rent',
    image: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=600&q=80',
    badge: 'Zero Brokerage',
    summary:
      'Prime 3-Floor Commercial Hub at Naibazar, Sathwa Road (near Sarnath), Varanasi — available floor-wise or complete building lease directly from owner.',
    packages: [
      '• Ground Floor Godam / Warehouse (2,200 sq.ft, High Shutter) — ₹35,000/mo',
      '• 1st Floor Corporate Commercial Office (1,800 sq.ft) — ₹28,000/mo',
      '• 2nd Floor Executive Studio & Suite (1,600 sq.ft) — ₹24,000/mo',
      '• Complete 3-Floor Building Combo Lease (5,600 sq.ft) — ₹78,000/mo',
      '• 60-Ft Wide Road, 3-Phase Power, CCTV & Dedicated Parking',
    ],
  },
  software: {
    num: '5',
    id: 'software',
    name: 'RB Software & Tech Hub',
    shortName: 'RB Software',
    route: '/software',
    image: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=600&q=80',
    badge: 'Cloud & ERP',
    summary:
      'Custom Business Websites, OmniPOS Smart Thermal Billing ERP with GST & Dynamic UPI QR, Android/iOS Mobile Apps & WhatsApp Business Automations.',
    packages: [
      '• Custom Business Websites & Multi-Tenant Cloud Portals (Next.js / React)',
      '• OmniPOS Thermal Billing + Dynamic UPI QR + GST Inventory Suite',
      '• Native Mobile Customer Booking Apps (Android & iOS)',
      '• Official Meta WhatsApp Business API Automated Reminders & Alerts',
      '• Built-in Interactive Project Cost Estimator available on Website',
    ],
  },
};

const SERVICE_LIST = [
  SERVICES_CATALOG.parlour,
  SERVICES_CATALOG.events,
  SERVICES_CATALOG.plotting,
  SERVICES_CATALOG.rent,
  SERVICES_CATALOG.software,
];

function createMainMenuMessage() {
  return {
    id: `bot-${Date.now()}-${Math.random()}`,
    sender: 'bot',
    card: {
      image: '/kashi-logo.png',
      imageFit: 'contain',
      badge: 'Kashi Service Desk',
      title: 'How can I help you?',
      subtitle: 'I am Kashi Service Assistant for you.',
    },
    text: 'Please click an option below or type its number / name:',
    options: [
      { key: '1', label: 'Services — Explore All 5 Businesses', action: 'GOTO_SERVICES' },
      { key: '2', label: 'About Us — Company & Varanasi Trust', action: 'GOTO_ABOUT' },
      { key: '3', label: 'Contact Us — Phone, Address & Timings', action: 'GOTO_CONTACT' },
      { key: '4', label: 'Send Inquiry — Book or Request Callback', action: 'GOTO_INQUIRY' },
      { key: '5', label: 'Help & FAQ — Booking, Locations & Account', action: 'GOTO_HELP' },
    ],
  };
}

export default function FloatingKashiChatbot() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { customer, submitServiceBooking } = useCustomer();

  const [isOpen, setIsOpen] = useState(false);
  const [inputText, setInputText] = useState('');
  const [step, setStep] = useState('MAIN');
  const [activeServiceId, setActiveServiceId] = useState(null);
  const [draftInquiry, setDraftInquiry] = useState({
    serviceId: 'parlour',
    name: '',
    phone: '',
    note: '',
  });
  const [messages, setMessages] = useState([createMainMenuMessage()]);

  const chatEndRef = useRef(null);

  useEffect(() => {
    if (isOpen) {
      chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isOpen]);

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

  const pushConversation = (userText, botMessage) => {
    setMessages((prev) => [
      ...prev,
      ...(userText ? [{ id: `u-${Date.now()}-${Math.random()}`, sender: 'user', text: userText }] : []),
      { id: `b-${Date.now() + 1}-${Math.random()}`, sender: 'bot', ...botMessage },
    ]);
  };

  const goToMainMenu = (userLabel) => {
    setStep('MAIN');
    setActiveServiceId(null);
    pushConversation(userLabel, createMainMenuMessage());
  };

  const goToServicesMenu = (userLabel) => {
    setStep('SERVICES');
    setActiveServiceId(null);
    pushConversation(userLabel, {
      text: '✨ Here is our list of Kashi Services. Select a service to view its details, packages & website:',
      options: [
        ...SERVICE_LIST.map((s) => ({
          key: s.num,
          label: `${s.name} (${s.badge})`,
          action: `SERVICE_${s.id}`,
        })),
        { key: '0', label: '← Back to Main Menu', action: 'GOTO_MAIN' },
      ],
    });
  };

  const goToServiceDetail = (serviceId, userLabel) => {
    const srv = SERVICES_CATALOG[serviceId];
    if (!srv) return;
    setStep(`SERVICE_DETAIL:${serviceId}`);
    setActiveServiceId(serviceId);
    pushConversation(userLabel, {
      card: {
        image: srv.image,
        imageFit: 'cover',
        badge: srv.badge,
        title: srv.name,
        subtitle: srv.summary,
      },
      text: `What would you like to know about ${srv.shortName}? Choose next step:`,
      options: [
        { key: '1', label: `View ${srv.shortName} Packages, Slots & Pricing`, action: `PACKAGES_${serviceId}` },
        { key: '2', label: `Visit ${srv.shortName} Website Page`, action: `VISIT_${serviceId}` },
        { key: '3', label: `Book / Send Inquiry for ${srv.shortName}`, action: `INQUIRE_${serviceId}` },
        { key: '9', label: '← Back to All Services List', action: 'GOTO_SERVICES' },
        { key: '0', label: '🏠 Main Menu', action: 'GOTO_MAIN' },
      ],
    });
  };

  const goToServicePackages = (serviceId, userLabel) => {
    const srv = SERVICES_CATALOG[serviceId];
    if (!srv) return;
    setStep(`SERVICE_PACKAGES:${serviceId}`);
    setActiveServiceId(serviceId);
    pushConversation(userLabel, {
      text: `📋 ${srv.name} — Key Highlights & Pricing:\n\n${srv.packages.join('\n')}\n\nWhat would you like to do next?`,
      options: [
        { key: '1', label: `Book / Send Inquiry for ${srv.shortName}`, action: `INQUIRE_${serviceId}` },
        { key: '2', label: `Open ${srv.shortName} Website`, action: `VISIT_${serviceId}` },
        { key: '9', label: `← Back to ${srv.shortName} Overview`, action: `SERVICE_${serviceId}` },
        { key: '0', label: '🏠 Main Menu', action: 'GOTO_MAIN' },
      ],
    });
  };

  const goToAboutMenu = (userLabel) => {
    setStep('ABOUT');
    pushConversation(userLabel, {
      card: {
        image: '/kashi-logo.png',
        imageFit: 'contain',
        badge: 'About Kashi Service',
        title: 'Trusted Multi-Business Group in Varanasi',
        subtitle: '5 dedicated service businesses under one transparent Varanasi brand.',
      },
      text: 'Choose what you want to explore about us:',
      options: [
        { key: '1', label: 'Our 5 Business Verticals Overview', action: 'ABOUT_PILLARS' },
        { key: '2', label: 'Why Customers Trust Kashi Service', action: 'ABOUT_TRUST' },
        { key: '3', label: 'See All Services List', action: 'GOTO_SERVICES' },
        { key: '0', label: '🏠 Back to Main Menu', action: 'GOTO_MAIN' },
      ],
    });
  };

  const goToContactMenu = (userLabel) => {
    setStep('CONTACT');
    pushConversation(userLabel, {
      text:
        '📞 Contact Kashi Service:\n• Helpline: +91 76519 72973 / +91 98765 43210\n• Email: info@kashiservice.com\n• Office Addresses:\n  1) Bhaisodi, Sarnath, Varanasi\n  2) Naibazar, Sathwa Road, Varanasi - 221007\n• Open: Monday – Sunday (09:00 AM – 09:00 PM)',
      options: [
        { key: '1', label: 'Call Helpline (+91 76519 72973)', action: 'CALL_NOW' },
        { key: '2', label: 'Open WhatsApp Chat', action: 'WHATSAPP_NOW' },
        { key: '3', label: 'Request Callback / Send Inquiry', action: 'GOTO_INQUIRY' },
        { key: '0', label: '🏠 Back to Main Menu', action: 'GOTO_MAIN' },
      ],
    });
  };

  const goToHelpMenu = (userLabel) => {
    setStep('HELP');
    pushConversation(userLabel, {
      text: '❓ Help & Support Topics — choose a question:',
      options: [
        { key: '1', label: 'How do I book Parlour, Event, Plot or Office Rent?', action: 'FAQ_BOOKING' },
        { key: '2', label: 'Where are Kashi Service offices located?', action: 'FAQ_LOCATION' },
        { key: '3', label: 'Can walk-in & online customers use the same portal?', action: 'FAQ_PORTAL' },
        { key: '0', label: '🏠 Back to Main Menu', action: 'GOTO_MAIN' },
      ],
    });
  };

  const startInquirySelect = (userLabel) => {
    setStep('INQUIRY_SELECT');
    pushConversation(userLabel, {
      text: '📝 Step 1 of 4 — Which service would you like to inquire about?',
      options: [
        ...SERVICE_LIST.map((s) => ({
          key: s.num,
          label: s.name,
          action: `PICK_INQ_${s.id}`,
        })),
        { key: '0', label: '✕ Cancel & Back to Main Menu', action: 'GOTO_MAIN' },
      ],
    });
  };

  const startInquiryNameStep = (serviceId, userLabel) => {
    const srv = SERVICES_CATALOG[serviceId] || SERVICES_CATALOG.parlour;
    setDraftInquiry({
      serviceId,
      name: customer?.name || '',
      phone: customer?.phone || '',
      note: '',
    });
    setStep('INQUIRY_NAME');
    pushConversation(userLabel, {
      text: `📝 Inquiry for ${srv.name}\n\nStep 2 of 4: Please type your Full Name in the box below (or click your saved name if shown):`,
      options: [
        ...(customer?.name
          ? [{ key: '1', label: `Use "${customer.name}"`, action: 'USE_SAVED_NAME' }]
          : []),
        { key: '0', label: '✕ Cancel to Main Menu', action: 'GOTO_MAIN' },
      ],
    });
  };

  const moveToPhoneStep = (enteredName, userLabel) => {
    setDraftInquiry((prev) => ({ ...prev, name: enteredName }));
    setStep('INQUIRY_PHONE');
    pushConversation(userLabel, {
      text: `Nice to meet you, ${enteredName}!\n\nStep 3 of 4: Please type your 10-digit Mobile / WhatsApp Number:`,
      options: [
        ...(customer?.phone
          ? [{ key: '1', label: `Use "${customer.phone}"`, action: 'USE_SAVED_PHONE' }]
          : []),
        { key: '0', label: '✕ Cancel to Main Menu', action: 'GOTO_MAIN' },
      ],
    });
  };

  const moveToNoteStep = (enteredPhone, userLabel) => {
    setDraftInquiry((prev) => ({ ...prev, phone: enteredPhone }));
    setStep('INQUIRY_NOTE');
    pushConversation(userLabel, {
      text: `Got your number (${enteredPhone}).\n\nStep 4 of 4: Please type your requirement / preferred date, OR click Skip to submit now:`,
      options: [
        { key: '1', label: 'Skip Note & Submit Inquiry Now', action: 'SUBMIT_SKIP_NOTE' },
        { key: '0', label: '✕ Cancel to Main Menu', action: 'GOTO_MAIN' },
      ],
    });
  };

  const finalizeInquiry = (noteText, userLabel) => {
    const srv = SERVICES_CATALOG[draftInquiry.serviceId] || SERVICES_CATALOG.parlour;
    const finalNote = noteText || 'Submitted via Kashi Assistant Chatbot';
    try {
      submitServiceBooking?.({
        serviceType: srv.id,
        serviceName: srv.name,
        customerName: draftInquiry.name,
        customerPhone: draftInquiry.phone,
        notes: finalNote,
      });
    } catch (err) {
      console.warn('Chatbot booking save note:', err);
    }
    setStep('MAIN');
    pushConversation(userLabel, {
      card: {
        image: srv.image,
        imageFit: 'cover',
        badge: 'Inquiry Saved ✓',
        title: `Thank you, ${draftInquiry.name}!`,
        subtitle: `Your inquiry for ${srv.name} (${draftInquiry.phone}) is registered. Our advisor will contact you shortly.`,
      },
      text: 'Would you like any other help today?',
      options: [
        { key: '1', label: `Visit ${srv.shortName} Website`, action: `VISIT_${srv.id}` },
        { key: '0', label: '🏠 Back to Main Menu', action: 'GOTO_MAIN' },
      ],
    });
  };

  const executeAction = (actionCode, displayLabel) => {
    if (actionCode === 'GOTO_MAIN') return goToMainMenu(displayLabel);
    if (actionCode === 'GOTO_SERVICES') return goToServicesMenu(displayLabel);
    if (actionCode === 'GOTO_ABOUT') return goToAboutMenu(displayLabel);
    if (actionCode === 'GOTO_CONTACT') return goToContactMenu(displayLabel);
    if (actionCode === 'GOTO_HELP') return goToHelpMenu(displayLabel);
    if (actionCode === 'GOTO_INQUIRY') return startInquirySelect(displayLabel);

    if (actionCode.startsWith('SERVICE_')) {
      return goToServiceDetail(actionCode.replace('SERVICE_', ''), displayLabel);
    }
    if (actionCode.startsWith('PACKAGES_')) {
      return goToServicePackages(actionCode.replace('PACKAGES_', ''), displayLabel);
    }
    if (actionCode.startsWith('VISIT_')) {
      const id = actionCode.replace('VISIT_', '');
      const srv = SERVICES_CATALOG[id];
      if (srv) {
        setIsOpen(false);
        navigate(srv.route);
      }
      return;
    }
    if (actionCode.startsWith('INQUIRE_')) {
      return startInquiryNameStep(actionCode.replace('INQUIRE_', ''), displayLabel);
    }
    if (actionCode.startsWith('PICK_INQ_')) {
      return startInquiryNameStep(actionCode.replace('PICK_INQ_', ''), displayLabel);
    }

    if (actionCode === 'ABOUT_PILLARS') {
      setStep('ABOUT_DETAIL');
      return pushConversation(displayLabel, {
        text:
          '🏛️ Our 5 Business Pillars:\n1. Golden Beauty Parlour & Salon\n2. Jay Gurudev Event & Management\n3. Real Estate Plotting & Colonies\n4. Office & Commercial Godam Rent\n5. RB Software & Tech Hub',
        options: [
          { key: '1', label: 'Explore Services in Detail', action: 'GOTO_SERVICES' },
          { key: '9', label: '← Back to About Menu', action: 'GOTO_ABOUT' },
          { key: '0', label: '🏠 Main Menu', action: 'GOTO_MAIN' },
        ],
      });
    }

    if (actionCode === 'ABOUT_TRUST') {
      setStep('ABOUT_DETAIL');
      return pushConversation(displayLabel, {
        text:
          '⭐ Why Customers Trust Kashi Service:\n• Transparent direct pricing across all 5 businesses\n• Dedicated specialist teams & legal documentation verification\n• Online bookings + walk-in customer desk support 7 days a week in Varanasi',
        options: [
          { key: '1', label: 'Contact Helpline & Address', action: 'GOTO_CONTACT' },
          { key: '9', label: '← Back to About Menu', action: 'GOTO_ABOUT' },
          { key: '0', label: '🏠 Main Menu', action: 'GOTO_MAIN' },
        ],
      });
    }

    if (actionCode === 'CALL_NOW') {
      window.location.href = 'tel:+917651972973';
      return;
    }

    if (actionCode === 'WHATSAPP_NOW') {
      window.open(
        'https://wa.me/917651972973?text=Hello%20Kashi%20Service%2C%20I%20would%20like%20assistance.',
        '_blank',
        'noopener,noreferrer'
      );
      return;
    }

    if (actionCode === 'FAQ_BOOKING') {
      setStep('HELP_DETAIL');
      return pushConversation(displayLabel, {
        text:
          '📅 Booking Guide:\nYou can book any service directly from its page or right here in chat! Just select "4. Send Inquiry" or open the website for Parlour, Events, Plotting, Office Rent, or Software.',
        options: [
          { key: '1', label: 'Start Quick Inquiry Here', action: 'GOTO_INQUIRY' },
          { key: '9', label: '← Back to Help Topics', action: 'GOTO_HELP' },
          { key: '0', label: '🏠 Main Menu', action: 'GOTO_MAIN' },
        ],
      });
    }

    if (actionCode === 'FAQ_LOCATION') {
      setStep('HELP_DETAIL');
      return pushConversation(displayLabel, {
        text:
          '📍 Our Varanasi Locations:\n• Event & Parlour Desk: Bhaisodi, Sarnath, Varanasi\n• Commercial Office, Godam & Plotting Desk: Naibazar, Sathwa Road (near Sarnath), Varanasi - 221007',
        options: [
          { key: '1', label: 'See Full Contact Details', action: 'GOTO_CONTACT' },
          { key: '9', label: '← Back to Help Topics', action: 'GOTO_HELP' },
          { key: '0', label: '🏠 Main Menu', action: 'GOTO_MAIN' },
        ],
      });
    }

    if (actionCode === 'FAQ_PORTAL') {
      setStep('HELP_DETAIL');
      return pushConversation(displayLabel, {
        text:
          '👤 Unified Customer Account:\nYes! Signing in once (via Google or Email/Phone) gives you one personal account across all 5 Kashi Service websites to track bookings, inquiries, and invoices.',
        options: [
          { key: '9', label: '← Back to Help Topics', action: 'GOTO_HELP' },
          { key: '0', label: '🏠 Main Menu', action: 'GOTO_MAIN' },
        ],
      });
    }

    if (actionCode === 'USE_SAVED_NAME' && customer?.name) {
      return moveToPhoneStep(customer.name, customer.name);
    }
    if (actionCode === 'USE_SAVED_PHONE' && customer?.phone) {
      return moveToNoteStep(customer.phone, customer.phone);
    }
    if (actionCode === 'SUBMIT_SKIP_NOTE') {
      return finalizeInquiry('', 'Skip Note & Submit');
    }
  };

  const handleUserTextSubmit = (e) => {
    e.preventDefault();
    const raw = inputText.trim();
    if (!raw) return;
    setInputText('');

    const q = raw.toLowerCase();

    // Global escape/reset keywords at ANY step
    if (q === '0' || q === 'menu' || q === 'main' || q === 'main menu' || q === 'home' || q === 'start' || q === 'hi' || q === 'hello') {
      return goToMainMenu(raw);
    }

    // Conversational guided inquiry steps accept free-text input directly
    if (step === 'INQUIRY_NAME') {
      return moveToPhoneStep(raw, raw);
    }
    if (step === 'INQUIRY_PHONE') {
      return moveToNoteStep(raw, raw);
    }
    if (step === 'INQUIRY_NOTE') {
      return finalizeInquiry(q === 'skip' ? '' : raw, raw);
    }

    // Match numbered option from the last bot message automatically (e.g. typing 1, 2, 3, 9)
    const lastBot = [...messages].reverse().find((m) => m.sender === 'bot' && m.options?.length > 0);
    if (lastBot) {
      const exactKeyMatch = lastBot.options.find((opt) => opt.key.toLowerCase() === q);
      if (exactKeyMatch) {
        return executeAction(exactKeyMatch.action, raw);
      }
      const labelPartialMatch = lastBot.options.find(
        (opt) => q.length >= 3 && opt.label.toLowerCase().includes(q)
      );
      if (labelPartialMatch) {
        return executeAction(labelPartialMatch.action, raw);
      }
    }

    // Global keyword jump (works from any menu)
    if (q.includes('service')) return goToServicesMenu(raw);
    if (q.includes('about') || q.includes('company')) return goToAboutMenu(raw);
    if (q.includes('contact') || q.includes('phone') || q.includes('number') || q.includes('address')) return goToContactMenu(raw);
    if (q.includes('help') || q.includes('faq')) return goToHelpMenu(raw);
    if (q.includes('inquir') || q.includes('book') || q.includes('callback')) return startInquirySelect(raw);

    if (q.includes('parlour') || q.includes('salon') || q.includes('beauty') || q.includes('makeup')) {
      return goToServiceDetail('parlour', raw);
    }
    if (q.includes('event') || q.includes('jay gurudev') || q.includes('wedding') || q.includes('aadiyogi')) {
      return goToServiceDetail('events', raw);
    }
    if (q.includes('plot') || q.includes('real estate') || q.includes('land') || q.includes('property')) {
      return goToServiceDetail('plotting', raw);
    }
    if (q.includes('rent') || q.includes('office') || q.includes('godam')) {
      return goToServiceDetail('rent', raw);
    }
    if (q.includes('software') || q.includes('tech') || q.includes('erp') || q.includes('pos') || q.includes('app')) {
      return goToServiceDetail('software', raw);
    }

    if (q === 'back' || q === '9') {
      if (step.startsWith('SERVICE_PACKAGES:')) {
        return goToServiceDetail(step.split(':')[1], raw);
      }
      if (step.startsWith('SERVICE_DETAIL:')) {
        return goToServicesMenu(raw);
      }
      return goToMainMenu(raw);
    }

    // Friendly prompt back to options
    pushConversation(raw, {
      text: `I couldn't match "${raw}". Please click an option below or type its number (like 1, 2, 0):`,
      options: lastBot?.options || createMainMenuMessage().options,
    });
  };

  return (
    <>
      {/* ── Floating Chatbot Launcher Button (Above WhatsApp button) ── */}
      {!isOpen && (
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          aria-label="Open Kashi Service Assistant Chatbot"
          title="Ask Kashi Assistant — Type number or click menu options"
          style={{
            position: 'fixed',
            bottom: 'clamp(74px, 10vw, 88px)',
            right: 'clamp(16px, 3vw, 26px)',
            zIndex: 910,
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            padding: '10px 15px 10px 12px',
            borderRadius: '999px',
            border: '1.5px solid #f3e8ff',
            background: 'linear-gradient(135deg, #3a034e 0%, #831843 60%, #be185d 100%)',
            color: '#ffffff',
            fontWeight: 800,
            fontSize: '12.5px',
            cursor: 'pointer',
            boxShadow: '0 10px 26px rgba(58, 3, 78, 0.34), 0 0 0 4px rgba(190, 24, 93, 0.14)',
            transition: 'transform 0.2s ease',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.transform = 'translateY(-2px) scale(1.03)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.transform = 'translateY(0) scale(1)';
          }}
        >
          <Bot size={20} color="#ffffff" style={{ flexShrink: 0 }} />
          <span className="hide-on-xs" style={{ whiteSpace: 'nowrap' }}>
            Kashi Chat
          </span>
        </button>
      )}

      {/* ── Guided Numbered Menu IVR Chatbot Drawer ── */}
      {isOpen && (
        <div
          style={{
            position: 'fixed',
            bottom: 'clamp(74px, 10vw, 88px)',
            right: 'clamp(12px, 2.5vw, 24px)',
            width: 'min(385px, calc(100vw - 24px))',
            maxHeight: 'min(565px, calc(100vh - 108px))',
            zIndex: 950,
            background: '#ffffff',
            borderRadius: '20px',
            border: '1.5px solid #e9d5ff',
            boxShadow: '0 24px 60px rgba(58, 3, 78, 0.28)',
            display: 'flex',
            flexDirection: 'column',
            overflow: 'hidden',
            fontFamily: 'Inter, system-ui, -apple-system, sans-serif',
          }}
        >
          {/* Chatbot Header */}
          <div
            style={{
              background: 'linear-gradient(135deg, #3a034e 0%, #831843 60%, #a55908 100%)',
              color: '#ffffff',
              padding: '11px 14px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '8px',
              flexShrink: 0,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '9px', minWidth: 0 }}>
              <div
                style={{
                  width: '36px',
                  height: '36px',
                  borderRadius: '11px',
                  background: '#ffffff',
                  padding: '3px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}
              >
                <img
                  src="/kashi-logo.png"
                  alt="Kashi Service"
                  style={{ width: '100%', height: '100%', objectFit: 'contain' }}
                />
              </div>
              <div style={{ minWidth: 0 }}>
                <div style={{ fontSize: '13.5px', fontWeight: 900, lineHeight: 1.15 }}>
                  Kashi Service Assistant
                </div>
                <div style={{ fontSize: '10.5px', color: '#fde68a', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#4ade80', display: 'inline-block' }} />
                  Guided Support • Click or Type Number
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexShrink: 0 }}>
              <button
                type="button"
                onClick={() => goToMainMenu('Main Menu')}
                title="Restart / Main Menu (0)"
                style={{
                  background: 'rgba(255, 255, 255, 0.16)',
                  border: 'none',
                  color: '#ffffff',
                  height: '30px',
                  padding: '0 9px',
                  borderRadius: '8px',
                  fontSize: '11px',
                  fontWeight: 800,
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '4px',
                  cursor: 'pointer',
                }}
              >
                <Home size={13} />
                <span>Menu</span>
              </button>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label="Close Chatbot"
                style={{
                  background: 'rgba(255, 255, 255, 0.16)',
                  border: 'none',
                  color: '#ffffff',
                  width: '30px',
                  height: '30px',
                  borderRadius: '8px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                }}
              >
                <X size={16} />
              </button>
            </div>
          </div>

          {/* Messages & Interactive Numbered Menus */}
          <div
            style={{
              flex: 1,
              overflowY: 'auto',
              padding: '12px',
              display: 'flex',
              flexDirection: 'column',
              gap: '12px',
              background: '#fdf8ff',
            }}
          >
            {messages.map((msg) => {
              const isUser = msg.sender === 'user';
              return (
                <div
                  key={msg.id}
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: isUser ? 'flex-end' : 'flex-start',
                    gap: '6px',
                  }}
                >
                  {/* Bot Rich Image Card (if present) */}
                  {!isUser && msg.card && (
                    <div
                      style={{
                        width: '92%',
                        background: '#ffffff',
                        borderRadius: '14px',
                        overflow: 'hidden',
                        border: '1px solid #f1e4f3',
                        boxShadow: '0 4px 12px rgba(58, 3, 78, 0.06)',
                      }}
                    >
                      <div
                        style={{
                          height: msg.card.imageFit === 'contain' ? '74px' : '118px',
                          background: msg.card.imageFit === 'contain' ? '#fffdfa' : '#f8fafc',
                          position: 'relative',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          padding: msg.card.imageFit === 'contain' ? '8px' : 0,
                          borderBottom: '1px solid #f1e4f3',
                        }}
                      >
                        <img
                          src={msg.card.image}
                          alt={msg.card.title}
                          style={{
                            width: msg.card.imageFit === 'contain' ? 'auto' : '100%',
                            height: '100%',
                            maxWidth: '100%',
                            objectFit: msg.card.imageFit || 'cover',
                          }}
                        />
                        {msg.card.badge && (
                          <span
                            style={{
                              position: 'absolute',
                              top: '8px',
                              right: '8px',
                              background: '#3a034e',
                              color: '#ffffff',
                              fontSize: '10px',
                              fontWeight: 800,
                              padding: '3px 9px',
                              borderRadius: '999px',
                            }}
                          >
                            {msg.card.badge}
                          </span>
                        )}
                      </div>
                      <div style={{ padding: '10px 12px' }}>
                        <div style={{ fontSize: '13.5px', fontWeight: 900, color: '#3a034e', lineHeight: 1.25 }}>
                          {msg.card.title}
                        </div>
                        <div style={{ fontSize: '11.5px', color: '#52415c', marginTop: '3px', lineHeight: 1.45 }}>
                          {msg.card.subtitle}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Message Text Bubble */}
                  {msg.text && (
                    <div
                      style={{
                        maxWidth: '92%',
                        padding: '9px 12px',
                        borderRadius: isUser ? '14px 14px 4px 14px' : '14px 14px 14px 4px',
                        background: isUser
                          ? 'linear-gradient(135deg, #3a034e 0%, #831843 100%)'
                          : '#ffffff',
                        color: isUser ? '#ffffff' : '#2e1039',
                        border: isUser ? 'none' : '1px solid #f1e4f3',
                        fontSize: '12.5px',
                        lineHeight: 1.5,
                        whiteSpace: 'pre-line',
                        boxShadow: '0 2px 6px rgba(58, 3, 78, 0.05)',
                      }}
                    >
                      {msg.text}
                    </div>
                  )}

                  {/* Structured Clickable Numbered List (Press Number or Click) */}
                  {!isUser && msg.options?.length > 0 && (
                    <div
                      style={{
                        width: '92%',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '5px',
                      }}
                    >
                      {msg.options.map((opt, idx) => (
                        <button
                          key={`${opt.action}-${idx}`}
                          type="button"
                          onClick={() => executeAction(opt.action, `${opt.key}. ${opt.label}`)}
                          style={{
                            width: '100%',
                            textAlign: 'left',
                            padding: '8px 10px',
                            borderRadius: '11px',
                            border: '1px solid #e9d5ff',
                            background: opt.key === '0' ? '#fffdfa' : '#ffffff',
                            color: '#3a034e',
                            fontSize: '12px',
                            fontWeight: 700,
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '9px',
                            boxShadow: '0 2px 5px rgba(58, 3, 78, 0.04)',
                            transition: 'all 0.14s ease',
                          }}
                          onMouseEnter={(e) => {
                            e.currentTarget.style.background = '#fdf4ff';
                            e.currentTarget.style.borderColor = '#be185d';
                          }}
                          onMouseLeave={(e) => {
                            e.currentTarget.style.background = opt.key === '0' ? '#fffdfa' : '#ffffff';
                            e.currentTarget.style.borderColor = '#e9d5ff';
                          }}
                        >
                          <span
                            style={{
                              minWidth: '22px',
                              height: '22px',
                              borderRadius: '7px',
                              background:
                                opt.key === '0' || opt.key === '9'
                                  ? '#fdf4ff'
                                  : 'linear-gradient(135deg, #3a034e 0%, #be185d 100%)',
                              color: opt.key === '0' || opt.key === '9' ? '#3a034e' : '#ffffff',
                              border: opt.key === '0' || opt.key === '9' ? '1px solid #e9d5ff' : 'none',
                              fontSize: '11px',
                              fontWeight: 900,
                              display: 'inline-flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              flexShrink: 0,
                            }}
                          >
                            {opt.key}
                          </span>
                          <span style={{ flex: 1, lineHeight: 1.3 }}>{opt.label}</span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}

            <div ref={chatEndRef} />
          </div>

          {/* Input Bar (Supports typing numbers 1-5, 0, names, or inquiry steps) */}
          <form
            onSubmit={handleUserTextSubmit}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              padding: '9px 10px',
              background: '#ffffff',
              borderTop: '1px solid #f1e4f3',
              flexShrink: 0,
            }}
          >
            <input
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder={
                step === 'INQUIRY_NAME'
                  ? 'Type your Full Name...'
                  : step === 'INQUIRY_PHONE'
                  ? 'Type your Mobile Number...'
                  : step === 'INQUIRY_NOTE'
                  ? 'Type requirement or "skip"...'
                  : 'Type number (1-5, 0) or service name...'
              }
              style={{
                flex: 1,
                padding: '8px 12px',
                borderRadius: '999px',
                border: '1px solid #e9d5ff',
                background: '#fffdfa',
                fontSize: '12.5px',
                color: '#2e1039',
                outline: 'none',
              }}
            />
            <button
              type="submit"
              aria-label="Send Message"
              style={{
                width: '36px',
                height: '36px',
                borderRadius: '50%',
                border: 'none',
                background: 'linear-gradient(135deg, #3a034e 0%, #be185d 100%)',
                color: '#ffffff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                flexShrink: 0,
              }}
            >
              <Send size={15} />
            </button>
          </form>
        </div>
      )}
    </>
  );
}
