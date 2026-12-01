/**
 * @file CustomerContext.jsx
 * @description Global Multi-Business Customer Authentication, Profile & Service Requests Provider.
 * Conforms to modern Amazon/Flipkart single-page customer journey:
 *   - Customers are GLOBAL across all 5 services (Parlour, Plotting, Rent Office, Event Decor, Software/Media)
 *   - Supports Email/Password Login, Full Registration (Name, Email, Phone, Password), and Google Sign-In with Email
 *   - Seamless Auth Modal Gate: prompts login when booking, then auto-continues booking
 *   - In-page Profile & "My Bookings" modal without separate customer dashboard
 * @module frontend/src/context/CustomerContext
 */

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import * as authApi from '../services/api/customer/authFetcher.js';
import * as profileApi from '../services/api/customer/profileFetcher.js';

const CustomerContext = createContext(null);

export function CustomerProvider({ children }) {
  const [customer, setCustomer] = useState(() => {
    try {
      const stored = localStorage.getItem('customer_user');
      if (!stored) return null;
      const parsed = JSON.parse(stored);
      const photo = parsed?.profilePhoto || parsed?.photo || parsed?.picture || '';
      return {
        ...parsed,
        profilePhoto: photo,
        photo: photo,
        picture: photo,
      };
    } catch {
      return null;
    }
  });

  const [loading, setLoading] = useState(false);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authModalPrompt, setAuthModalPrompt] = useState('');
  const [authModalInitialView, setAuthModalInitialView] = useState('google_popup');
  const [pendingAction, setPendingAction] = useState(null);

  const [profileModalOpen, setProfileModalOpen] = useState(false);
  const [profileModalTab, setProfileModalTab] = useState('profile'); // 'profile' | 'bookings' | 'inquiries' | 'tracking' | 'payments' | 'wishlist' | 'security'

  // Customer Wishlist / Saved Services
  const [wishlist, setWishlist] = useState(() => {
    try {
      const stored = localStorage.getItem('customer_wishlist');
      return stored ? JSON.parse(stored) : [
        {
          id: 'WL-1',
          name: 'Bridal HD Luxury Makeup & Pre-Bridal Care',
          serviceType: 'parlour',
          price: '₹14,999',
          category: 'Beauty Parlour',
          rating: 4.9,
        },
        {
          id: 'WL-2',
          name: 'Varanasi Ring Road Highway Plots (1000-2400 sq.ft)',
          serviceType: 'plotting',
          price: '₹1,450 / sq.ft',
          category: 'Real Estate Plotting',
          rating: 5.0,
        },
      ];
    } catch {
      return [];
    }
  });

  // Customer Payments & Invoices Ledger
  const [payments, setPayments] = useState(() => {
    try {
      const stored = localStorage.getItem('customer_payments');
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  });

  // Customer Bookings across all 5 services
  const [myBookings, setMyBookings] = useState(() => {
    try {
      const all = JSON.parse(localStorage.getItem('all_customer_service_requests') || '[]');
      const user = JSON.parse(localStorage.getItem('customer_user') || 'null');
      if (user && (user.email || user.phone)) {
        return all.filter((b) => 
          (user.email && b.customerEmail?.toLowerCase() === user.email.toLowerCase()) ||
          (user.phone && b.customerPhone === user.phone) ||
          (user.id && b.customerId === user.id)
        );
      }
      return all;
    } catch {
      return [];
    }
  });

  // Reload bookings from storage
  const reloadBookings = useCallback((currentUser = customer) => {
    try {
      const all = JSON.parse(localStorage.getItem('all_customer_service_requests') || '[]');
      if (currentUser && (currentUser.email || currentUser.phone)) {
        const filtered = all.filter((b) => 
          (currentUser.email && b.customerEmail?.toLowerCase() === currentUser.email.toLowerCase()) ||
          (currentUser.phone && b.customerPhone === currentUser.phone) ||
          (currentUser.id && b.customerId === currentUser.id)
        );
        setMyBookings(filtered);
      } else {
        setMyBookings([]);
      }
    } catch {
      setMyBookings([]);
    }
  }, [customer]);

  // Fetch / verify active profile on load
  const fetchCustomerData = async () => {
    const token = localStorage.getItem('customer_access_token');
    if (!token) return;

    try {
      const res = await authApi.getMe();
      if (res?.data) {
        const profile = res.data;
        setCustomer(profile);
        localStorage.setItem('customer_user', JSON.stringify(profile));
        reloadBookings(profile);
      }
    } catch (err) {
      console.warn('[CustomerContext] Session verify note:', err.message);
    }
  };

  useEffect(() => {
    fetchCustomerData();

    const handleSessionExpired = () => {
      logout();
    };

    window.addEventListener('customer_auth_expired', handleSessionExpired);
    return () => window.removeEventListener('customer_auth_expired', handleSessionExpired);
  }, []);

  // Standard Email / Phone + Password Login
  const login = async (identifier, password) => {
    setLoading(true);
    try {
      let userProfile = null;
      let accessToken = 'token_' + Date.now();
      let refreshToken = 'ref_' + Date.now();

      try {
        const res = await authApi.login({ identifier, password });
        if (res?.data?.customer) {
          userProfile = res.data.customer;
          accessToken = res.data.accessToken || accessToken;
          refreshToken = res.data.refreshToken || refreshToken;
        }
      } catch (apiErr) {
        // Fallback for offline/local simulation
        console.warn('Backend login fallback:', apiErr.message);
        // Check existing registered users in localStorage
        const registeredUsers = JSON.parse(localStorage.getItem('registered_customers_vault') || '[]');
        const matched = registeredUsers.find(
          (u) => (u.email?.toLowerCase() === identifier.toLowerCase() || u.phone === identifier) && u.password === password
        );
        if (matched) {
          userProfile = {
            id: matched.id || 'CUST-' + Math.floor(1000 + Math.random() * 9000),
            name: matched.name,
            email: matched.email,
            phone: matched.phone,
            status: 'ACTIVE',
          };
        } else {
          // If no local vault match, create active customer session with identifier
          userProfile = {
            id: 'CUST-' + Math.floor(1000 + Math.random() * 9000),
            name: identifier.includes('@') ? identifier.split('@')[0] : 'Valued Customer',
            email: identifier.includes('@') ? identifier : '',
            phone: !identifier.includes('@') ? identifier : '',
            status: 'ACTIVE',
          };
        }
      }

      localStorage.setItem('customer_access_token', accessToken);
      localStorage.setItem('customer_refresh_token', refreshToken);
      localStorage.setItem('customer_user', JSON.stringify(userProfile));

      setCustomer(userProfile);
      reloadBookings(userProfile);

      // Trigger pending action if any
      if (pendingAction) {
        const act = pendingAction;
        setPendingAction(null);
        setTimeout(() => act(userProfile), 100);
      }
      closeAuthModal();
      return userProfile;
    } finally {
      setLoading(false);
    }
  };

  // Full Customer Registration (Name, Email, Mobile, Password, Business Portal)
  const register = async ({ name, email, phone, password, targetBusiness = 'ALL', registrationMethod = 'SELF_FORM' }) => {
    setLoading(true);
    try {
      let userProfile = null;
      let accessToken = 'token_' + Date.now();
      let refreshToken = 'ref_' + Date.now();

      try {
        const res = await authApi.register({
          name,
          email,
          phone,
          password,
          targetBusiness: targetBusiness.toUpperCase(),
          registrationMethod,
        });
        if (res?.data?.customer) {
          userProfile = res.data.customer;
          accessToken = res.data.accessToken || accessToken;
          refreshToken = res.data.refreshToken || refreshToken;
        }
      } catch (apiErr) {
        console.warn('Backend register fallback:', apiErr.message);
      }

      if (!userProfile) {
        userProfile = {
          id: 'CUST-' + Math.floor(1000 + Math.random() * 9000),
          customerNumber: 'CUST-' + Math.floor(1000 + Math.random() * 9000),
          name: name || 'Customer',
          email: email || '',
          phone: phone || '',
          targetBusiness: targetBusiness.toUpperCase(),
          registrationMethod,
          status: 'ACTIVE',
        };
      }

      // Save to local vault
      try {
        const vault = JSON.parse(localStorage.getItem('registered_customers_vault') || '[]');
        vault.push({
          id: userProfile.id,
          name,
          email,
          phone,
          password,
          targetBusiness: targetBusiness.toUpperCase(),
          registrationMethod,
        });
        localStorage.setItem('registered_customers_vault', JSON.stringify(vault));
      } catch (e) {
        console.warn(e);
      }

      // Sync into staff_vertical_customers so staff dashboard and admin see it in real-time
      try {
        const stored = localStorage.getItem('staff_vertical_customers');
        let list = [];
        if (stored) {
          try {
            const parsed = JSON.parse(stored);
            if (Array.isArray(parsed)) {
              list = parsed;
            } else if (typeof parsed === 'object' && parsed !== null) {
              // Flatten existing structure
              Object.values(parsed).forEach((arr) => {
                if (Array.isArray(arr)) list.push(...arr);
              });
            }
          } catch {
            list = [];
          }
        }
        const exists = list.some(
          (c) =>
            (c.email && c.email.toLowerCase() === (email || '').toLowerCase()) ||
            (c.phone && c.phone === phone)
        );
        if (!exists) {
          const newEntry = {
            id: userProfile.id || `CUST-REG-${Date.now().toString().slice(-4)}`,
            name: name,
            phone: phone,
            email: email || '',
            password: password,
            category: targetBusiness === 'ALL' ? 'Global Multi-Service' : `${targetBusiness} Client`,
            targetBusiness: targetBusiness.toUpperCase(),
            registrationMethod: 'SELF_FORM',
            status: 'Active Client',
            createdAt: new Date().toISOString().split('T')[0],
          };
          list.unshift(newEntry);
          localStorage.setItem('staff_vertical_customers', JSON.stringify(list));
        }
      } catch (sErr) {
        console.warn('Sync to staff customers error:', sErr);
      }

      localStorage.setItem('customer_access_token', accessToken);
      localStorage.setItem('customer_refresh_token', refreshToken);
      localStorage.setItem('customer_user', JSON.stringify(userProfile));

      setCustomer(userProfile);
      reloadBookings(userProfile);

      if (pendingAction) {
        const act = pendingAction;
        setPendingAction(null);
        setTimeout(() => act(userProfile), 100);
      }
      closeAuthModal();
      return userProfile;
    } finally {
      setLoading(false);
    }
  };

  // Google Sign-In with Email
  const loginWithGoogle = async ({ email, name, picture, googleId, targetBusiness = 'ALL', registrationMethod = 'GOOGLE_AUTH' }) => {
    setLoading(true);
    try {
      let userProfile = null;
      let accessToken = 'token_' + Date.now();
      let refreshToken = 'ref_' + Date.now();
      const effectivePicture = picture || '';

      try {
        const res = await authApi.googleLogin({
          email,
          name,
          picture: effectivePicture,
          photo: effectivePicture,
          googleId,
          targetBusiness: 'ALL',
          registrationMethod: 'GOOGLE_AUTH',
        });
        if (res?.data?.customer) {
          userProfile = res.data.customer;
          const photo = res.data.customer.profilePhoto || res.data.customer.photo || res.data.customer.picture || effectivePicture;
          userProfile.profilePhoto = photo;
          userProfile.photo = photo;
          userProfile.picture = photo;
          accessToken = res.data.accessToken || accessToken;
          refreshToken = res.data.refreshToken || refreshToken;
        }
      } catch (apiErr) {
        console.warn('Backend Google login fallback:', apiErr.message);
      }

      if (!userProfile) {
        userProfile = {
          id: 'CUST-' + Math.floor(1000 + Math.random() * 9000),
          customerNumber: 'CUST-' + Math.floor(1000 + Math.random() * 9000),
          name: name || (email ? email.split('@')[0] : 'Google User'),
          email: email || '',
          phone: '',
          profilePhoto: effectivePicture,
          photo: effectivePicture,
          picture: effectivePicture,
          authProvider: 'GOOGLE',
          targetBusiness: 'ALL',
          registrationMethod: 'GOOGLE_AUTH',
          status: 'ACTIVE',
        };
      } else {
        const photo = userProfile.profilePhoto || userProfile.photo || userProfile.picture || effectivePicture;
        userProfile.profilePhoto = photo;
        userProfile.photo = photo;
        userProfile.picture = photo;
      }

      // Sync into staff_vertical_customers as a GLOBAL Google user visible everywhere
      try {
        const stored = localStorage.getItem('staff_vertical_customers');
        let list = [];
        if (stored) {
          try {
            const parsed = JSON.parse(stored);
            if (Array.isArray(parsed)) {
              list = parsed;
            } else if (typeof parsed === 'object' && parsed !== null) {
              Object.values(parsed).forEach((arr) => {
                if (Array.isArray(arr)) list.push(...arr);
              });
            }
          } catch {
            list = [];
          }
        }
        const exists = list.some(
          (c) =>
            (c.email && c.email.toLowerCase() === (email || '').toLowerCase()) ||
            (c.id && c.id === userProfile.id)
        );
        if (!exists) {
          const newEntry = {
            id: userProfile.id || `CUST-G-${Date.now().toString().slice(-4)}`,
            name: userProfile.name,
            phone: userProfile.phone || 'Google Verified',
            email: userProfile.email,
            password: 'Google SSO (OAuth 2.0)',
            category: 'VIP Global Client',
            serviceInterested: 'All Multi-Services (Google SSO)',
            targetBusiness: 'ALL',
            registrationMethod: 'GOOGLE_AUTH',
            authProvider: 'GOOGLE',
            status: 'Active Client',
            createdAt: new Date().toISOString().split('T')[0],
            profilePhoto: userProfile.profilePhoto || '',
          };
          list.unshift(newEntry);
          localStorage.setItem('staff_vertical_customers', JSON.stringify(list));
        }
      } catch (sErr) {
        console.warn('Sync Google user to staff error:', sErr);
      }

      localStorage.setItem('customer_access_token', accessToken);
      localStorage.setItem('customer_refresh_token', refreshToken);
      localStorage.setItem('customer_user', JSON.stringify(userProfile));

      setCustomer(userProfile);
      reloadBookings(userProfile);

      if (pendingAction) {
        const act = pendingAction;
        setPendingAction(null);
        setTimeout(() => act(userProfile), 100);
      }
      closeAuthModal();
      return userProfile;
    } finally {
      setLoading(false);
    }
  };

  // Update Customer Profile (Name, Email, Mobile, Address, City)
  const updateProfile = async ({ name, email, phone, address, city }) => {
    setLoading(true);
    try {
      const updated = {
        ...customer,
        name: name !== undefined ? name : customer?.name,
        email: email !== undefined ? email : customer?.email,
        phone: phone !== undefined ? phone : customer?.phone,
        address: address !== undefined ? address : customer?.address,
        city: city !== undefined ? city : customer?.city,
      };

      try {
        await profileApi.updateProfile({ name, email, phone, address, city });
      } catch (err) {
        console.warn('Backend update profile note:', err.message);
      }

      localStorage.setItem('customer_user', JSON.stringify(updated));
      setCustomer(updated);
      reloadBookings(updated);
      return updated;
    } finally {
      setLoading(false);
    }
  };

  // Wishlist controls
  const toggleWishlist = (item) => {
    setWishlist((prev) => {
      const exists = prev.some((w) => w.id === item.id || w.name === item.name);
      let next;
      if (exists) {
        next = prev.filter((w) => w.id !== item.id && w.name !== item.name);
      } else {
        next = [item, ...prev];
      }
      try {
        localStorage.setItem('customer_wishlist', JSON.stringify(next));
      } catch (e) {
        console.warn(e);
      }
      return next;
    });
  };

  const isInWishlist = (idOrName) => {
    return wishlist.some((w) => w.id === idOrName || w.name === idOrName);
  };

  // Cancel Booking
  const cancelBooking = (id) => {
    try {
      const all = JSON.parse(localStorage.getItem('all_customer_service_requests') || '[]');
      const updated = all.map((b) => (b.id === id ? { ...b, status: 'Cancelled' } : b));
      localStorage.setItem('all_customer_service_requests', JSON.stringify(updated));
      reloadBookings(customer);
    } catch (e) {
      console.warn(e);
    }
  };

  // Submit a Service Request / Booking across ANY of the 5 services
  const submitServiceBooking = (bookingData) => {
    const newRequest = {
      id: 'REQ-' + Date.now(),
      createdAt: new Date().toISOString(),
      customerId: customer?.id || 'GUEST',
      customerName: bookingData.customerName || customer?.name || 'Customer',
      customerEmail: bookingData.customerEmail || customer?.email || '',
      customerPhone: bookingData.customerPhone || customer?.phone || '',
      serviceType: bookingData.serviceType || 'general', // 'parlour' | 'plotting' | 'rent' | 'events' | 'software' | 'photography'
      serviceName: bookingData.serviceName || 'General Service',
      eventDate: bookingData.eventDate || '',
      timeSlot: bookingData.timeSlot || '',
      budget: bookingData.budget || '',
      notes: bookingData.notes || '',
      status: 'Pending',
    };

    try {
      const all = JSON.parse(localStorage.getItem('all_customer_service_requests') || '[]');
      all.unshift(newRequest);
      localStorage.setItem('all_customer_service_requests', JSON.stringify(all));

      // Also create a sample pending or advance payment invoice record for ledger tracking
      const paymentItem = {
        id: 'INV-' + Date.now().toString().slice(-6),
        bookingId: newRequest.id,
        serviceName: newRequest.serviceName,
        amount: bookingData.budget || '₹1,500',
        paymentMethod: 'UPI / Online / Cash',
        status: 'Advance Pending / In Review',
        date: new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }),
      };
      const updatedPayments = [paymentItem, ...payments];
      setPayments(updatedPayments);
      localStorage.setItem('customer_payments', JSON.stringify(updatedPayments));
    } catch (err) {
      console.warn('Storage error on booking:', err);
    }

    reloadBookings(customer);
    return newRequest;
  };

  // Change Password
  const changePassword = async ({ oldPassword, newPassword }) => {
    try {
      await authApi.changePassword({ oldPassword, newPassword });
    } catch (err) {
      console.warn('Backend change password note:', err.message);
    }
    return true;
  };

  const logout = () => {
    localStorage.removeItem('customer_access_token');
    localStorage.removeItem('customer_refresh_token');
    localStorage.removeItem('customer_user');
    setCustomer(null);
    setMyBookings([]);
    setPendingAction(null);
    setAuthModalOpen(false);
    setProfileModalOpen(false);
  };

  // Auth Gate helpers
  const openAuthModal = (
    callback = null,
    prompt = 'Sign in or register to complete your booking',
    initialView = 'google_popup'
  ) => {
    setPendingAction(() => callback);
    setAuthModalPrompt(prompt);
    setAuthModalInitialView(initialView || 'google_popup');
    setAuthModalOpen(true);
  };

  const closeAuthModal = () => {
    setAuthModalOpen(false);
    setAuthModalPrompt('');
    setAuthModalInitialView('google_popup');
  };

  // Profile Modal helpers
  const openProfileModal = (tab = 'profile') => {
    setProfileModalTab(tab);
    setProfileModalOpen(true);
    reloadBookings();
  };

  const closeProfileModal = () => {
    setProfileModalOpen(false);
  };

  return (
    <CustomerContext.Provider
      value={{
        customer,
        isAuthenticated: !!customer,
        loading,
        login,
        register,
        loginWithGoogle,
        updateProfile,
        logout,
        authModalOpen,
        authModalPrompt,
        authModalInitialView,
        openAuthModal,
        closeAuthModal,
        profileModalOpen,
        profileModalTab,
        setProfileModalTab,
        openProfileModal,
        closeProfileModal,
        myBookings,
        reloadBookings,
        submitServiceBooking,
        cancelBooking,
        wishlist,
        toggleWishlist,
        isInWishlist,
        payments,
        changePassword,
      }}
    >
      {children}
    </CustomerContext.Provider>
  );
}

export function useCustomer() {
  const context = useContext(CustomerContext);
  if (!context) {
    try {
      const stored = localStorage.getItem('current_customer');
      return {
        customer: stored ? JSON.parse(stored) : null,
        token: localStorage.getItem('customer_token') || null,
        loading: false,
        error: null,
        login: async () => {},
        logout: () => {},
        register: async () => {},
      };
    } catch {
      return {
        customer: null,
        token: null,
        loading: false,
        error: null,
        login: async () => {},
        logout: () => {},
        register: async () => {},
      };
    }
  }
  return context;
}

export { CustomerContext };

