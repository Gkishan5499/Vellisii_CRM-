import React, { useState } from 'react';
import { Eye, EyeOff, ArrowRight, KeyRound, Mail, Lock, CheckCircle2, X } from 'lucide-react';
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

  // Forgot Password Modal State
  const [isForgotOpen, setIsForgotOpen] = useState(false);
  const [forgotStep, setForgotStep] = useState<'email' | 'otp'>('email');
  const [forgotEmail, setForgotEmail] = useState('');
  const [otpCode, setOtpCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isForgotLoading, setIsForgotLoading] = useState(false);
  const [demoOtpHint, setDemoOtpHint] = useState('');

  // Quick credentials list for developer & client testing
  const QUICK_CREDS = [
    { label: 'Super Admin', email: 'kishan143ch@gmail.com', password: 'password', role: 'Super Admin' },
    { label: 'Manager', email: 'janice.h@vellisii.edu', password: 'password', role: 'Manager' },
    { label: 'Receptionist', email: 'receptionist@vellisii.edu', password: 'password', role: 'Receptionist' },
    { label: 'Faculty', email: 'helen.clark@vellisii.edu', password: 'password', role: 'Teacher' },
    { label: 'Student', email: 'sarah.j@vellisii.edu', password: 'password', role: 'Student' }
  ];

  // Keep URL clean as /login
  React.useEffect(() => {
    if (window.location.pathname !== '/login') {
      window.history.replaceState(null, '', '/login');
    }
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      showToast('Validation Error', 'Please supply both email and password.', 'error');
      return;
    }

    setIsLoading(true);
    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ email: email.trim(), password })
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

      showToast('Login Successful', `Welcome back, ${resData.data.user.name} [${resData.data.user.role}]!`, 'success');
      onLoginSuccess(resData.data.user, resData.data.accessToken);
    } catch (err: any) {
      console.error('Login Error:', err);
      showToast('Authentication Failed', err.message || 'Invalid email or password.', 'error');
    } finally {
      setIsLoading(false);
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
            <span className="text-[10px] font-bold tracking-wider uppercase bg-blue-50 text-blue-600 border border-blue-100 px-2.5 py-1 rounded-full">
              Enterprise CRM
            </span>
          </div>

          {/* Welcome Text */}
          <div>
            <h1 className="text-3xl font-bold text-slate-900 tracking-tight">
              Welcome Back!
            </h1>
          </div>

          {/* Login Form */}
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
                placeholder="hisalim.ux@gmail.com"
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
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-700 transition-colors"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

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

          {/* Quick Demo Test Credentials Pills */}
          <div className="pt-6 border-t border-slate-100 space-y-3">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block text-center">
              Quick Fill Demo Credentials
            </span>
            <div className="flex flex-wrap justify-center gap-1.5">
              {QUICK_CREDS.map((cred) => (
                <button
                  key={cred.label}
                  type="button"
                  onClick={() => {
                    setEmail(cred.email);
                    setPassword(cred.password);
                    showToast('Credentials Loaded', `Preset ${cred.label} (${cred.email}) ready.`, 'info');
                  }}
                  className="px-3 py-1.5 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 hover:text-slate-900 text-xs font-semibold transition-all cursor-pointer"
                >
                  ⚡ {cred.label}
                </button>
              ))}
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
