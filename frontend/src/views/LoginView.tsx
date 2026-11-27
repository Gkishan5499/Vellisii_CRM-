import React, { useState, useEffect } from 'react';
import { Eye, EyeOff, ArrowRight, ArrowLeft, KeyRound, Mail, Lock, CheckCircle2, X, ShieldCheck, RefreshCw } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface LoginViewProps {
  onLoginSuccess: (user: any, token: string) => void;
  showToast: (title: string, message: string, type: 'success' | 'error' | 'info') => void;
}

export const LoginView: React.FC<LoginViewProps> = ({ onLoginSuccess, showToast }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  // Two-Step Email OTP Authentication State
  const [loginStep, setLoginStep] = useState<'credentials' | 'otp'>('credentials');
  const [loginOtp, setLoginOtp] = useState('');
  const [isVerifyingOtp, setIsVerifyingOtp] = useState(false);
  const [isResendingOtp, setIsResendingOtp] = useState(false);
  const [otpCountdown, setOtpCountdown] = useState(0);

  // Forgot Password Modal State
  const [isForgotOpen, setIsForgotOpen] = useState(false);
  const [forgotStep, setForgotStep] = useState<'email' | 'otp'>('email');
  const [forgotEmail, setForgotEmail] = useState('');
  const [otpCode, setOtpCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isForgotLoading, setIsForgotLoading] = useState(false);
  const [demoOtpHint, setDemoOtpHint] = useState('');

  // Portal links configuration
  interface PortalLink {
    id: string;
    label: string;
    path: string;
    badge: string;
    roleHint: string;
    placeholderEmail: string;
  }

  const PORTAL_LINKS: PortalLink[] = [
    {
      id: 'super-admin',
      label: 'Super Admin',
      path: '/login',
      badge: 'Enterprise CRM',
      roleHint: 'Super Administrator',
      placeholderEmail: 'hisalim.ux@gmail.com'
    },
    {
      id: 'manager',
      label: 'Manager',
      path: '/login/admin',
      badge: 'Management Portal',
      roleHint: 'Branch Manager',
      placeholderEmail: 'manager@vellisii.com'
    },
    {
      id: 'receptionist',
      label: 'Receptionist',
      path: '/login/employee',
      badge: 'Front Desk & Staff',
      roleHint: 'Front Desk & Staff',
      placeholderEmail: 'receptionist@vellisii.com'
    },
    {
      id: 'faculty',
      label: 'Faculty',
      path: '/login/teacher',
      badge: 'Faculty Portal',
      roleHint: 'Academic Faculty',
      placeholderEmail: 'faculty@vellisii.com'
    },
    {
      id: 'student',
      label: 'Student',
      path: '/login/student',
      badge: 'Student Portal',
      roleHint: 'Academy Student',
      placeholderEmail: 'student@vellisii.com'
    }
  ];

  // Detect initial portal from URL path
  const getInitialPortal = (): PortalLink => {
    if (typeof window === 'undefined') return PORTAL_LINKS[0];
    const cleanPath = window.location.pathname.replace(/\/$/, '') || '/login';
    const found = PORTAL_LINKS.find((p) => p.path === cleanPath);
    return found || PORTAL_LINKS[0];
  };

  const [activePortalId, setActivePortalId] = useState<string>(() => getInitialPortal().id);
  const currentPortal = PORTAL_LINKS.find((p) => p.id === activePortalId) || PORTAL_LINKS[0];

  // Listen to browser forward/back navigation
  useEffect(() => {
    const handlePopState = () => {
      const cleanPath = window.location.pathname.replace(/\/$/, '') || '/login';
      const found = PORTAL_LINKS.find((p) => p.path === cleanPath);
      if (found) {
        setActivePortalId(found.id);
      }
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  // Handle switching portal login URL without auto-filling credentials
  const handleSelectPortal = (portal: PortalLink) => {
    setActivePortalId(portal.id);
    // User requested: keep email and password blank so user/admin enters them manually
    setEmail('');
    setPassword('');
    setLoginOtp('');
    setLoginStep('credentials');
    window.history.pushState(null, '', portal.path);
    showToast('Portal Switched', `Active login link: ${portal.path}. Enter your credentials manually.`, 'info');
  };

  // Timer countdown for resending login OTP
  useEffect(() => {
    let timer: any = null;
    if (otpCountdown > 0) {
      timer = setInterval(() => {
        setOtpCountdown((prev) => (prev > 0 ? prev - 1 : 0));
      }, 1000);
    }
    return () => {
      if (timer) clearInterval(timer);
    };
  }, [otpCountdown]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      showToast('Validation Error', 'Please supply both email and password.', 'error');
      return;
    }

    setIsLoading(true);
    const cleanEmail = email.trim().toLowerCase();
    const savedTrustedDeviceToken = typeof window !== 'undefined'
      ? localStorage.getItem(`vellisii_trusted_device_${cleanEmail}`)
      : null;

    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          email: cleanEmail,
          password,
          trustedDeviceToken: savedTrustedDeviceToken || undefined
        })
      });

      let resData: any = {};
      const contentType = response.headers.get('content-type');
      if (contentType && contentType.includes('application/json')) {
        resData = await response.json();
      } else {
        const text = await response.text();
        resData = { message: text || `Server error (${response.status})` };
      }

      if (!response.ok) {
        throw new Error(resData.message || 'Authentication failed. Please check your email and password.');
      }

      // Check if server requires OTP verification
      if (resData.requiresOtp) {
        setLoginStep('otp');
        setLoginOtp('');
        setOtpCountdown(60);
        showToast('Verification Code Sent', resData.message || `A 6-digit code has been sent to ${email}.`, 'success');
        return;
      }

      // If tokens returned directly (fallback/30-day trusted device bypass)
      if (resData.data?.user) {
        if (resData.trustedDeviceToken) {
          localStorage.setItem(`vellisii_trusted_device_${cleanEmail}`, resData.trustedDeviceToken);
        }
        showToast('Login Successful', `Welcome back, ${resData.data.user.name}! 30-day trusted session active.`, 'success');
        onLoginSuccess(resData.data.user, resData.data.accessToken);
      }
    } catch (err: any) {
      console.error('Login Error:', err);
      showToast('Authentication Failed', err.message || 'Invalid email or password.', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerifyLoginOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!loginOtp || loginOtp.trim().length !== 6) {
      showToast('Validation Error', 'Please enter the complete 6-digit verification code.', 'error');
      return;
    }

    setIsVerifyingOtp(true);
    const cleanEmail = email.trim().toLowerCase();
    try {
      const response = await fetch('/api/auth/login/verify-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: cleanEmail, otp: loginOtp.trim() })
      });

      let resData: any = {};
      const contentType = response.headers.get('content-type');
      if (contentType && contentType.includes('application/json')) {
        resData = await response.json();
      } else {
        const text = await response.text();
        resData = { message: text || `Server error (${response.status})` };
      }

      if (!response.ok) {
        throw new Error(resData.message || 'Invalid or expired verification code.');
      }

      // Persist 30-day trusted device token
      if (resData.trustedDeviceToken) {
        localStorage.setItem(`vellisii_trusted_device_${cleanEmail}`, resData.trustedDeviceToken);
      }

      showToast('Device Verified (30 Days)', `Email verified! This device is now trusted for 30 days without daily OTP prompts.`, 'success');
      onLoginSuccess(resData.data.user, resData.data.accessToken);
    } catch (err: any) {
      console.error('Verify Login OTP Error:', err);
      showToast('Verification Failed', err.message || 'Invalid verification code.', 'error');
    } finally {
      setIsVerifyingOtp(false);
    }
  };

  const handleResendLoginOtp = async () => {
    if (otpCountdown > 0 || isResendingOtp) return;
    setIsResendingOtp(true);
    try {
      const response = await fetch('/api/auth/login/resend-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim() })
      });

      const resData = await response.json();
      if (!response.ok) {
        throw new Error(resData.message || 'Failed to resend code.');
      }

      setOtpCountdown(60);
      showToast('New Code Sent', resData.message || `A new verification code was sent to ${email}.`, 'success');
    } catch (err: any) {
      showToast('Resend Failed', err.message || 'Could not resend OTP.', 'error');
    } finally {
      setIsResendingOtp(false);
    }
  };

  const handleOpenForgot = () => {
    setForgotEmail(email || 'kishan143ch@gmail.com');
    setForgotStep('email');
    setOtpCode('');
    setNewPassword('');
    setConfirmPassword('');
    setDemoOtpHint('');
    setIsForgotOpen(true);
  };

  const handleRequestOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!forgotEmail) {
      showToast('Validation Error', 'Please enter your registered email address.', 'error');
      return;
    }
    setIsForgotLoading(true);
    try {
      const response = await fetch('/api/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: forgotEmail.trim() })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || 'Failed to send OTP code.');

      if (data.demoOtp) {
        setDemoOtpHint(data.demoOtp);
      }
      showToast('Verification Code Sent', data.message || `OTP code sent to ${forgotEmail}.`, 'success');
      setForgotStep('otp');
    } catch (err: any) {
      console.error('Forgot Password Error:', err);
      showToast('Error', err.message || 'Failed to request reset OTP.', 'error');
    } finally {
      setIsForgotLoading(false);
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!otpCode) {
      showToast('Validation Error', 'Please enter the 6-digit OTP code.', 'error');
      return;
    }
    if (!newPassword || newPassword.length < 4) {
      showToast('Validation Error', 'Password must be at least 4 characters long.', 'error');
      return;
    }
    if (newPassword !== confirmPassword) {
      showToast('Validation Error', 'Passwords do not match.', 'error');
      return;
    }

    setIsForgotLoading(true);
    try {
      const response = await fetch('/api/auth/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: forgotEmail.trim(), otp: otpCode.trim(), newPassword })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || 'Failed to reset password.');

      showToast('Password Reset Successful', 'Your password has been updated. Signing in now...', 'success');

      // Update form values
      setEmail(forgotEmail.trim());
      setPassword(newPassword);
      setIsForgotOpen(false);

      // Attempt automatic sign-in
      const loginRes = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: forgotEmail.trim(), password: newPassword })
      });
      const loginData = await loginRes.json();
      if (loginRes.ok && loginData?.data?.user) {
        onLoginSuccess(loginData.data.user, loginData.data.accessToken);
      }
    } catch (err: any) {
      console.error('Reset Password Error:', err);
      showToast('Reset Failed', err.message || 'Invalid OTP code or email.', 'error');
    } finally {
      setIsForgotLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full flex bg-slate-50 font-sans select-none overflow-hidden relative">

      {/* LEFT SECTION: Vibrant Gradient Banner & Brand Feature Visual */}
      <div className="hidden lg:flex lg:w-1/2 relative bg-gradient-to-br from-[#2b56f5] via-[#2d46e5] to-[#1a237e] text-white p-12 lg:p-16 flex-col justify-between overflow-hidden">

        {/* Abstract Vector Line Pattern Overlay */}
        <div className="absolute inset-0 pointer-events-none opacity-25">
          <svg className="w-full h-full" viewBox="0 0 800 800" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M-100 200 C150 100, 350 400, 600 200 C750 80, 850 350, 950 250" stroke="white" strokeWidth="1.5" />
            <path d="M-50 350 C200 200, 400 550, 650 350 C800 200, 900 500, 1000 400" stroke="white" strokeWidth="1.5" />
            <path d="M0 500 C250 350, 450 700, 700 500 C850 350, 950 650, 1050 550" stroke="white" strokeWidth="1.5" />

            {/* Skewed Geometric Rectangles */}
            <g transform="translate(180, -40) rotate(-18) scale(1.3)">
              <rect x="50" y="50" width="400" height="600" rx="36" stroke="white" strokeWidth="1.2" fill="none" opacity="0.4" />
              <rect x="90" y="90" width="400" height="600" rx="36" stroke="white" strokeWidth="1.2" fill="none" opacity="0.3" />
              <rect x="130" y="130" width="400" height="600" rx="36" stroke="white" strokeWidth="1.2" fill="none" opacity="0.2" />
              <rect x="170" y="170" width="400" height="600" rx="36" stroke="white" strokeWidth="1.2" fill="none" opacity="0.1" />
            </g>
          </svg>
        </div>

        {/* Top Brand Icon / Logo */}
        <div className="relative z-10">
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.5 }}
            className="flex items-center gap-3 mb-8"
          >
            <div className="w-14 h-14 rounded-2xl overflow-hidden shadow-lg bg-white p-1 flex items-center justify-center ring-4 ring-white/20">
              <img src="/logo.jpeg" alt="Vellisii Logo" className="w-full h-full object-cover rounded-xl" />
            </div>
            <div>
              <span className="text-xl font-extrabold tracking-tight text-white block">Vellisii</span>
              <span className="text-[10px] text-white/70 font-semibold uppercase tracking-wider">Beauty & Salon CRM</span>
            </div>
          </motion.div>
        </div>

        {/* Middle Main Heading & Text */}
        <div className="relative z-10 my-auto max-w-lg space-y-6">
          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.1 }}
          >
            <h1 className="text-5xl lg:text-6xl font-extrabold tracking-tight leading-tight text-white flex items-center gap-3">
              Hello <br />
              <span className="flex items-center gap-3">
                Vellisii! <span className="inline-block animate-bounce">👋</span>
              </span>
            </h1>
          </motion.div>

          <motion.p
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="text-white/80 text-base lg:text-lg leading-relaxed font-normal"
          >
            Skip repetitive manual CRM tasks. Streamline salon bookings, student courses, and client automation with ease!
          </motion.p>
        </div>

        {/* Bottom Copyright */}
        <div className="relative z-10 pt-8 border-t border-white/10 text-xs text-white/60 font-medium">
          © 2026 Vellisii CRM. All rights reserved.
        </div>
      </div>

      {/* RIGHT SECTION: Minimalist Clean Sign In Form */}
      <div className="w-full lg:w-1/2 flex flex-col justify-center px-8 sm:px-16 lg:px-24 py-12 bg-white relative">

        <div className="max-w-md w-full mx-auto space-y-8">

          {/* Brand Logo Header */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <img src="/logo.jpeg" alt="Vellisii Logo" className="w-10 h-10 rounded-xl object-cover shadow-sm border border-slate-100 p-0.5" />
              <h2 className="text-2xl font-black text-slate-900 tracking-tight font-sans">
                Vellisii<span className="text-blue-600">.</span>
              </h2>
            </div>
            <span className="text-[10px] font-bold tracking-wider uppercase bg-blue-50 text-blue-600 border border-blue-100 px-2.5 py-1 rounded-full transition-all">
              {currentPortal.badge}
            </span>
          </div>

          {/* Welcome Text or OTP Step Header */}
          {loginStep === 'credentials' ? (
            <div className="space-y-1">
              <h1 className="text-3xl font-bold text-slate-900 tracking-tight">
                Welcome Back!
              </h1>
              <div className="flex items-center gap-2 text-xs text-slate-500 font-medium">
                <span>Login Link:</span>
                <code className="px-2 py-0.5 rounded bg-slate-100 text-blue-600 font-mono font-semibold text-[11px] border border-slate-200">
                  {currentPortal.path}
                </code>
                <span className="text-slate-300">•</span>
                <span className="text-slate-600">{currentPortal.roleHint}</span>
              </div>
            </div>
          ) : (
            <div className="space-y-2 animate-in fade-in duration-200">
              <button
                type="button"
                onClick={() => setLoginStep('credentials')}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-900 transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Back to sign in</span>
              </button>
              <h1 className="text-3xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
                <span>Verify Your Email</span>
                <ShieldCheck className="w-6 h-6 text-emerald-600 inline" />
              </h1>
              <p className="text-xs text-slate-500 leading-relaxed">
                A 6-digit verification code has been dispatched to:
              </p>
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-blue-50 border border-blue-100 text-blue-700 font-bold text-xs font-mono">
                <Mail className="w-3.5 h-3.5" />
                <span>{email}</span>
              </div>
              <div className="flex items-start gap-2 p-2.5 rounded-lg bg-emerald-50 border border-emerald-100 text-[11px] text-emerald-800 font-medium mt-1">
                <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <span><strong>30-Day Device Trust:</strong> Once verified, this device will not require an OTP for the next 30 days.</span>
              </div>
            </div>
          )}

          {/* STEP 1: Login Credentials Form */}
          {loginStep === 'credentials' && (
            <form onSubmit={handleSubmit} className="space-y-6 pt-2">

              {/* Email Field */}
              <div className="space-y-2">
                <label className="text-xs font-semibold text-slate-700 block">
                  Email Address
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={currentPortal.placeholderEmail}
                  className="w-full px-4 py-3 bg-slate-50/80 border-b-2 border-slate-200 focus:border-blue-600 text-sm text-slate-900 outline-none transition-all placeholder:text-slate-400 rounded-t-lg"
                />
              </div>

              {/* Password Field */}
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <label className="text-xs font-semibold text-slate-700 block">
                    Password
                  </label>
                </div>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••••••"
                    className="w-full px-4 py-3 pr-12 bg-slate-50/80 border-b-2 border-slate-200 focus:border-blue-600 text-sm text-slate-900 outline-none transition-all placeholder:text-slate-400 rounded-t-lg"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((s) => !s)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-700 transition-colors cursor-pointer"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              {/* 30-Day Trusted Device Badge if recognized */}
              {email && typeof window !== 'undefined' && localStorage.getItem(`vellisii_trusted_device_${email.trim().toLowerCase()}`) && (
                <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-emerald-50/80 border border-emerald-100 text-[11px] text-emerald-700 font-medium animate-in fade-in duration-150">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                  <span>30-Day Trusted Device Recognized • Quick login enabled</span>
                </div>
              )}

              {/* Primary Action Button */}
              <button
                type="submit"
                disabled={isLoading}
                className="w-full py-3.5 bg-[#18181b] hover:bg-black text-white font-bold text-sm rounded-xl shadow-lg shadow-slate-900/10 hover:shadow-xl transition-all cursor-pointer flex items-center justify-center gap-2 active:scale-[0.99] disabled:opacity-75"
              >
                {isLoading ? (
                  <div className="h-5 w-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  <span>Login Now</span>
                )}
              </button>

              {/* Forget Password Link */}
              <div className="text-center pt-2 text-xs text-slate-500 font-normal">
                Forget password{' '}
                <button
                  type="button"
                  onClick={handleOpenForgot}
                  className="font-bold text-slate-900 underline hover:text-blue-600 transition-colors cursor-pointer"
                >
                  Click here
                </button>
              </div>

            </form>
          )}

          {/* STEP 2: Two-Step Email OTP Verification Form */}
          {loginStep === 'otp' && (
            <form onSubmit={handleVerifyLoginOtp} className="space-y-6 pt-2 animate-in fade-in duration-200">
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <label className="text-xs font-semibold text-slate-700 block">
                    6-Digit Verification Code
                  </label>
                  <span className="text-[11px] text-slate-400 font-mono">
                    {otpCountdown > 0 ? `Resend in ${otpCountdown}s` : 'Code active'}
                  </span>
                </div>
                <input
                  type="text"
                  inputMode="numeric"
                  pattern="[0-9]*"
                  maxLength={6}
                  autoFocus
                  required
                  value={loginOtp}
                  onChange={(e) => setLoginOtp(e.target.value.replace(/[^0-9]/g, '').slice(0, 6))}
                  placeholder="••••••"
                  className="w-full px-4 py-3.5 bg-slate-50/90 border-2 border-slate-200 focus:border-blue-600 text-center font-mono text-2xl tracking-[0.5em] font-extrabold text-slate-900 outline-none transition-all rounded-xl shadow-xs placeholder:text-slate-300"
                />
                <p className="text-[11px] text-slate-500 text-center pt-1">
                  Please enter the code sent to your Gmail inbox.
                </p>
              </div>

              {/* Primary Action Button */}
              <button
                type="submit"
                disabled={isVerifyingOtp || loginOtp.trim().length !== 6}
                className="w-full py-3.5 bg-[#18181b] hover:bg-black text-white font-bold text-sm rounded-xl shadow-lg shadow-slate-900/10 hover:shadow-xl transition-all cursor-pointer flex items-center justify-center gap-2 active:scale-[0.99] disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {isVerifyingOtp ? (
                  <div className="h-5 w-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  <>
                    <span>Verify &amp; Enter Portal</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>

              {/* Resend and Change Email Links */}
              <div className="flex items-center justify-between text-xs pt-1">
                <div>
                  {otpCountdown > 0 ? (
                    <span className="text-slate-400">Resend code in <strong className="font-mono text-slate-600">{otpCountdown}s</strong></span>
                  ) : (
                    <button
                      type="button"
                      onClick={handleResendLoginOtp}
                      disabled={isResendingOtp}
                      className="font-bold text-blue-600 hover:text-blue-800 transition-colors cursor-pointer inline-flex items-center gap-1"
                    >
                      <RefreshCw className={`w-3 h-3 ${isResendingOtp ? 'animate-spin' : ''}`} />
                      <span>Resend OTP Code</span>
                    </button>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => setLoginStep('credentials')}
                  className="text-slate-500 hover:text-slate-800 underline transition-colors cursor-pointer"
                >
                  Change email
                </button>
              </div>
            </form>
          )}

          {/* Portal Login Links */}
          <div className="pt-6 border-t border-slate-100 space-y-3">
            <div className="text-center space-y-0.5">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                PORTAL LOGIN LINKS
              </span>
              <p className="text-[11px] text-slate-500">
                Click to switch login link (enter credentials manually):
              </p>
            </div>
            <div className="flex flex-wrap justify-center gap-1.5">
              {PORTAL_LINKS.map((portal) => {
                const isActive = currentPortal.id === portal.id;
                return (
                  <button
                    key={portal.id}
                    type="button"
                    onClick={() => handleSelectPortal(portal)}
                    className={`px-3 py-1.5 rounded-lg border text-xs font-semibold transition-all cursor-pointer flex items-center gap-1.5 ${
                      isActive
                        ? 'bg-blue-600 text-white border-blue-600 shadow-sm shadow-blue-500/25 ring-2 ring-blue-500/20'
                        : 'border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 hover:text-slate-900'
                    }`}
                    title={`Switch to ${portal.label} (${portal.path})`}
                  >
                    <span className={isActive ? 'text-white' : 'text-amber-500'}>⚡</span>
                    <span>{portal.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

        </div>

      </div>

      {/* FORGOT PASSWORD MODAL */}
      <AnimatePresence>
        {isForgotOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
              onClick={() => setIsForgotOpen(false)}
            />

            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              className="bg-white rounded-3xl shadow-2xl border border-slate-100 max-w-md w-full p-8 relative z-10 space-y-6 text-slate-800"
            >
              {/* Close Button */}
              <button
                type="button"
                onClick={() => setIsForgotOpen(false)}
                className="absolute top-6 right-6 p-2 text-slate-400 hover:text-slate-700 rounded-full hover:bg-slate-100 transition-colors"
              >
                <X className="h-5 w-5" />
              </button>

              {/* Modal Header */}
              <div className="flex items-center gap-3">
                <div className="h-12 w-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                  <KeyRound className="h-6 w-6" />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-slate-900">Reset Account Password</h3>
                  <p className="text-xs text-slate-500">
                    {forgotStep === 'email'
                      ? 'Enter your registered email address to receive an OTP code.'
                      : 'Enter the 6-digit OTP verification code & your new password.'}
                  </p>
                </div>
              </div>

              {/* Step Indicator */}
              <div className="flex items-center gap-2 pt-1">
                <div className={`h-1.5 flex-1 rounded-full ${forgotStep === 'email' ? 'bg-blue-600' : 'bg-emerald-500'}`} />
                <div className={`h-1.5 flex-1 rounded-full ${forgotStep === 'otp' ? 'bg-blue-600' : 'bg-slate-200'}`} />
              </div>

              {/* STEP 1: Request OTP Code */}
              {forgotStep === 'email' ? (
                <form onSubmit={handleRequestOtp} className="space-y-4">
                  <div className="space-y-2">
                    <label className="text-xs font-bold uppercase tracking-wider text-slate-500 block">
                      Account Email Address
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                        <Mail className="h-4 w-4" />
                      </div>
                      <input
                        type="email"
                        required
                        value={forgotEmail}
                        onChange={(e) => setForgotEmail(e.target.value)}
                        placeholder="e.g. kishan143ch@gmail.com"
                        className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:border-blue-600 outline-none transition-all"
                      />
                    </div>
                  </div>

                  <div className="flex justify-end gap-3 pt-2">
                    <button
                      type="button"
                      onClick={() => setIsForgotOpen(false)}
                      className="px-5 py-2.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-50 transition-colors"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={isForgotLoading}
                      className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-md shadow-blue-500/20 transition-all flex items-center gap-2 disabled:opacity-75 cursor-pointer"
                    >
                      {isForgotLoading ? (
                        <div className="h-4 w-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      ) : (
                        <>
                          <span>Send Verification Code</span>
                          <ArrowRight className="h-4 w-4" />
                        </>
                      )}
                    </button>
                  </div>
                </form>
              ) : (
                /* STEP 2: Enter OTP & Set New Password */
                <form onSubmit={handleResetPassword} className="space-y-4">

                  {/* Demo OTP Hint Pill */}
                  {demoOtpHint && (
                    <div className="p-3 bg-blue-50 border border-blue-100 rounded-xl text-xs text-blue-700 flex items-center justify-between">
                      <span>OTP Code sent to email!</span>
                      <button
                        type="button"
                        onClick={() => setOtpCode(demoOtpHint)}
                        className="font-bold underline text-blue-800 hover:text-blue-900"
                      >
                        ⚡ Fill OTP ({demoOtpHint})
                      </button>
                    </div>
                  )}

                  <div className="space-y-2">
                    <label className="text-xs font-bold uppercase tracking-wider text-slate-500 block">
                      6-Digit OTP Code
                    </label>
                    <input
                      type="text"
                      required
                      maxLength={6}
                      value={otpCode}
                      onChange={(e) => setOtpCode(e.target.value)}
                      placeholder="e.g. 849201"
                      className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-mono tracking-widest font-bold text-center text-slate-900 focus:border-blue-600 outline-none transition-all"
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-xs font-bold uppercase tracking-wider text-slate-500 block">
                      New Password
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                        <Lock className="h-4 w-4" />
                      </div>
                      <input
                        type="password"
                        required
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        placeholder="••••••••••••"
                        className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:border-blue-600 outline-none transition-all"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-xs font-bold uppercase tracking-wider text-slate-500 block">
                      Confirm New Password
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                        <Lock className="h-4 w-4" />
                      </div>
                      <input
                        type="password"
                        required
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        placeholder="••••••••••••"
                        className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:border-blue-600 outline-none transition-all"
                      />
                    </div>
                  </div>

                  <div className="flex justify-between items-center pt-2">
                    <button
                      type="button"
                      onClick={() => setForgotStep('email')}
                      className="text-xs font-semibold text-slate-500 hover:text-slate-800 underline"
                    >
                      ← Change Email
                    </button>

                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => setIsForgotOpen(false)}
                        className="px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-50 transition-colors"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        disabled={isForgotLoading}
                        className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-md shadow-emerald-500/20 transition-all flex items-center gap-2 disabled:opacity-75 cursor-pointer"
                      >
                        {isForgotLoading ? (
                          <div className="h-4 w-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                        ) : (
                          <>
                            <CheckCircle2 className="h-4 w-4" />
                            <span>Reset & Sign In</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>

                </form>
              )}

            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
};
