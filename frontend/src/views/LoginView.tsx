import React, { useState } from 'react';
import { User, Lock, ArrowRight, Shield, Sparkles, CheckCircle2 } from 'lucide-react';

interface LoginViewProps {
  onLoginSuccess: (user: any, token: string) => void;
  showToast: (title: string, message: string, type: 'success' | 'error' | 'info') => void;
}

export const LoginView: React.FC<LoginViewProps> = ({ onLoginSuccess, showToast }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  // Quick credentials list for developer testing
  const QUICK_CREDS = [
    { label: 'Super Admin', email: 'kishan143ch@gmail.com', password: 'password', role: 'Super Admin' },
    { label: 'Manager', email: 'janice.h@vellisii.edu', password: 'password', role: 'Manager' },
    { label: 'Receptionist', email: 'receptionist@vellisii.edu', password: 'password', role: 'Receptionist' },
    { label: 'Faculty', email: 'helen.clark@vellisii.edu', password: 'password', role: 'Teacher' },
    { label: 'Student', email: 'sarah.j@vellisii.edu', password: 'password', role: 'Student' }
  ];

  // Always keep URL clean as /login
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
      // Unified common login endpoint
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

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-[#0B0F19] relative overflow-hidden select-none font-sans p-4">
      
      {/* Subtle Faded Grid Background */}
      <div className="absolute inset-0 bg-[radial-gradient(#1e293b_1px,transparent_1px)] [background-size:24px_24px] opacity-40 pointer-events-none" />

      {/* Main Login Card */}
      <div className="w-full max-w-4xl grid grid-cols-1 md:grid-cols-12 gap-0 relative z-10 rounded-2xl overflow-hidden shadow-2xl border border-slate-800 bg-slate-900">
        
        {/* Left Panel: Aesthetics & Branding */}
        <div className="hidden md:flex md:col-span-5 flex-col justify-between p-10 relative overflow-hidden border-r border-slate-800 bg-slate-950">
          
          {/* Brand Header */}
          <div className="relative z-20 flex items-center gap-2.5">
            <div className="h-9 w-9 rounded-xl bg-blue-600 flex items-center justify-center shadow-lg shadow-blue-500/20">
              <Shield className="h-5 w-5 text-white" />
            </div>
            <div>
              <span className="text-base font-bold text-white tracking-tight block leading-none">Vellisii</span>
              <span className="text-[10px] text-slate-400 font-medium">Beauty & Salon CRM</span>
            </div>
          </div>

          {/* Middle Info Banner */}
          <div className="relative z-20 my-8 space-y-3">
            <span className="inline-block text-[10px] font-bold text-blue-400 bg-blue-500/10 border border-blue-500/20 px-2.5 py-1 rounded-full uppercase tracking-wider">
              Unified Access Portal
            </span>
            <h1 className="text-xl font-bold text-white leading-tight">
              One Workspace for All Salon & Academy Staff
            </h1>
            <p className="text-slate-400 text-xs leading-relaxed font-normal">
              Enter your authorized account email and password. Your role privileges and workspace interface will automatically activate.
            </p>
          </div>

          {/* Bottom System Status */}
          <div className="relative z-20 pt-6 border-t border-slate-850 space-y-2">
            <div className="flex items-center justify-between text-[10px] text-slate-500">
              <span>Security Protocol</span>
              <span className="text-slate-400 font-mono font-medium">TLS 1.3 / AES-256</span>
            </div>
            <div className="flex items-center justify-between text-[10px] text-slate-500">
              <span>CRM Engine Status</span>
              <span className="text-emerald-500 font-medium flex items-center gap-1">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 inline-block animate-pulse" />
                Operational
              </span>
            </div>
          </div>

        </div>

        {/* Right Panel: Common Login Form */}
        <div className="md:col-span-7 p-8 sm:p-12 flex flex-col justify-center bg-slate-900 relative">
          
          <div className="space-y-1 mb-8 relative z-10">
            <h2 className="text-lg font-bold text-white">Sign In to Your Workspace</h2>
            <p className="text-xs text-slate-400">
              Please enter your authorized email address and password to begin your session.
            </p>
          </div>

          {/* Common Login Form */}
          <form onSubmit={handleSubmit} className="space-y-4 relative z-10">
            
            {/* Email Input */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400 font-sans">
                Email Address
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                  <User className="h-4 w-4 text-slate-500" />
                </div>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="e.g. name@vellisii.edu"
                  className="w-full pl-10 pr-4 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-200 focus:outline-none focus:border-blue-500 transition-all placeholder:text-slate-600 focus:ring-1 focus:ring-blue-500/20"
                />
              </div>
            </div>

            {/* Password Input */}
            <div className="space-y-1.5 font-sans">
              <div className="flex justify-between items-center">
                <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Password
                </label>
                <a href="#forgot" className="text-[10px] text-slate-500 hover:text-blue-500 transition-colors">
                  Forgot password?
                </a>
              </div>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                  <Lock className="h-4 w-4 text-slate-500" />
                </div>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  className="w-full pl-10 pr-4 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-200 focus:outline-none focus:border-blue-500 transition-all placeholder:text-slate-600 focus:ring-1 focus:ring-blue-500/20"
                />
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isLoading}
              className="w-full flex items-center justify-center gap-2 py-2.5 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-800 text-white font-bold text-xs rounded-xl shadow-md transition-all duration-200 cursor-pointer mt-2"
            >
              {isLoading ? (
                <div className="h-4.5 w-4.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <>
                  <span>Sign In to Workspace</span>
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>
          </form>

          {/* Quick Demo Test Credentials Pills */}
          <div className="mt-8 pt-6 border-t border-slate-800 text-[10px] text-slate-500 flex flex-col items-center gap-2 justify-center relative z-10 font-sans">
            <span className="text-slate-500 text-[10px] font-bold uppercase tracking-wider">Quick Fill Test Credentials</span>
            <div className="flex flex-wrap justify-center gap-1.5">
              {QUICK_CREDS.map((cred) => (
                <button
                  key={cred.label}
                  type="button"
                  onClick={() => {
                    setEmail(cred.email);
                    setPassword(cred.password);
                    showToast('Credentials Filled', `Loaded ${cred.label} credentials (${cred.email}).`, 'info');
                  }}
                  className="px-2.5 py-1 rounded-lg border border-slate-800 bg-slate-950/60 hover:bg-slate-950 text-slate-400 hover:text-white transition-all cursor-pointer font-medium text-[10px]"
                >
                  ⚡ {cred.label}
                </button>
              ))}
            </div>
          </div>

        </div>

      </div>
    </div>
  );
};
