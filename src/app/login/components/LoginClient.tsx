'use client';

import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useRouter } from 'next/navigation';
import { Droplets, Eye, EyeOff, Shield, AlertTriangle, Loader2, Activity, MapPin, Zap } from 'lucide-react';
import { login, saveAuth, getRedirectPath } from '@/lib/auth';

interface LoginFormValues {
  username: string;
  password: string;
  rememberMe: boolean;
}

export default function LoginClient() {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormValues>({
    defaultValues: { username: '', password: '', rememberMe: false },
  });

  const onSubmit = async (data: LoginFormValues) => {
    setIsLoading(true);
    setAuthError(null);
    // Backend integration point: POST /api/auth/login with { username, password }
    await new Promise((r) => setTimeout(r, 900));
    const result = login(data.username, data.password);
    if (!result) {
      setAuthError(
        `Invalid credentials. Try: admin / admin123 or officer1 / officer123`
      );
      setIsLoading(false);
      return;
    }
    saveAuth(result);
    router.push(getRedirectPath(result.user.role));
  };

  return (
    <div className="min-h-screen flex bg-[hsl(222,47%,6%)]">
      {/* Left Panel — Branding */}
      <div className="hidden lg:flex lg:w-[52%] xl:w-[55%] flex-col relative overflow-hidden bg-gradient-to-br from-[hsl(222,47%,7%)] via-[hsl(210,60%,8%)] to-[hsl(199,80%,6%)]">
        {/* Animated grid background */}
        <div className="absolute inset-0 opacity-10"
          style={{
            backgroundImage: 'linear-gradient(hsl(199,89%,48%) 1px, transparent 1px), linear-gradient(90deg, hsl(199,89%,48%) 1px, transparent 1px)',
            backgroundSize: '48px 48px',
          }}
        />
        {/* Glow orbs */}
        <div className="absolute top-1/4 left-1/3 w-96 h-96 rounded-full bg-sky-500/8 blur-3xl pointer-events-none" />
        <div className="absolute bottom-1/3 right-1/4 w-64 h-64 rounded-full bg-blue-600/10 blur-3xl pointer-events-none" />

        {/* Logo */}
        <div className="relative z-10 p-10">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-sky-500/20 border border-sky-500/30 flex items-center justify-center">
              <Droplets className="w-5 h-5 text-sky-400" />
            </div>
            <span className="text-xl font-semibold text-white tracking-tight">AquaPredict</span>
          </div>
        </div>

        {/* Hero content */}
        <div className="relative z-10 flex-1 flex flex-col justify-center px-10 pb-16">
          <div className="mb-3">
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-sky-500/10 border border-sky-500/20 text-sky-400 text-xs font-medium tracking-wide uppercase">
              <span className="w-1.5 h-1.5 rounded-full bg-sky-400 animate-pulse" />
              Live Monitoring Active
            </span>
          </div>
          <h1 className="text-4xl xl:text-5xl font-bold text-white leading-tight mb-4">
            Urban Flooding<br />
            <span className="text-sky-400">Intelligence Engine</span>
          </h1>
          <p className="text-[hsl(215,20%,65%)] text-base leading-relaxed max-w-md mb-10">
            Real-time flood risk prediction across 12 city wards. Monitor 2,500+ hotspots, track drain sensor data, and coordinate officer response — all from one command center.
          </p>

          {/* Live stats */}
          <div className="grid grid-cols-3 gap-4 mb-10">
            {[
              { icon: MapPin, label: 'Active Hotspots', value: '2,647', color: 'text-amber-400', bg: 'bg-amber-500/10 border-amber-500/20' },
              { icon: Activity, label: 'Wards Monitored', value: '12', color: 'text-sky-400', bg: 'bg-sky-500/10 border-sky-500/20' },
              { icon: Zap, label: 'Critical Alerts', value: '27', color: 'text-red-400', bg: 'bg-red-500/10 border-red-500/20' },
            ].map((stat) => (
              <div key={`stat-${stat.label}`} className={`rounded-xl border p-4 ${stat.bg}`}>
                <stat.icon className={`w-4 h-4 ${stat.color} mb-2`} />
                <div className={`text-2xl font-bold font-mono tabular-nums ${stat.color}`}>{stat.value}</div>
                <div className="text-[hsl(215,15%,45%)] text-xs mt-0.5">{stat.label}</div>
              </div>
            ))}
          </div>

          {/* Risk level legend */}
          <div className="flex items-center gap-6">
            {[
              { level: 'L1', color: 'bg-green-500', label: 'Low' },
              { level: 'L2', color: 'bg-amber-500', label: 'Moderate' },
              { level: 'L3', color: 'bg-orange-500', label: 'High' },
              { level: 'L4', color: 'bg-red-500', label: 'Critical' },
            ].map((r) => (
              <div key={`legend-${r.level}`} className="flex items-center gap-1.5">
                <span className={`w-2 h-2 rounded-full ${r.color}`} />
                <span className="text-[hsl(215,15%,45%)] text-xs">{r.level} {r.label}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Footer */}
        <div className="relative z-10 px-10 pb-8">
          <p className="text-[hsl(215,15%,35%)] text-xs">
            © 2026 AquaPredict · Brihanmumbai Municipal Corporation · Data refreshed every 60s
          </p>
        </div>
      </div>

      {/* Right Panel — Login Form */}
      <div className="flex-1 flex flex-col items-center justify-center px-6 py-12 lg:px-12 xl:px-16">
        {/* Mobile logo */}
        <div className="flex items-center gap-3 mb-10 lg:hidden">
          <div className="w-9 h-9 rounded-xl bg-sky-500/20 border border-sky-500/30 flex items-center justify-center">
            <Droplets className="w-4 h-4 text-sky-400" />
          </div>
          <span className="text-lg font-semibold text-white">AquaPredict</span>
        </div>

        <div className="w-full max-w-sm">
          <div className="mb-8">
            <h2 className="text-2xl font-semibold text-white mb-1.5">Sign in to your account</h2>
            <p className="text-[hsl(215,20%,55%)] text-sm">Enter your credentials to access the flood control dashboard</p>
          </div>

          {/* Auth error */}
          {authError && (
            <div className="mb-5 flex items-start gap-3 px-4 py-3 rounded-xl bg-red-500/10 border border-red-500/20 fade-in">
              <AlertTriangle className="w-4 h-4 text-red-400 mt-0.5 flex-shrink-0" />
              <p className="text-red-300 text-sm leading-relaxed">{authError}</p>
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
            {/* Username */}
            <div>
              <label htmlFor="username" className="block text-sm font-medium text-[hsl(215,20%,75%)] mb-1.5">
                Username
              </label>
              <input
                id="username"
                type="text"
                autoComplete="username"
                placeholder="e.g. admin"
                className={`w-full px-4 py-2.5 rounded-xl bg-[hsl(222,35%,12%)] border text-white text-sm placeholder:text-[hsl(215,15%,35%)] focus:outline-none focus:ring-2 focus:ring-sky-500/50 transition-all duration-150 ${
                  errors.username ? 'border-red-500/60' : 'border-[hsl(222,25%,20%)] focus:border-sky-500/60'
                }`}
                {...register('username', { required: 'Username is required' })}
              />
              {errors.username && (
                <p className="mt-1.5 text-xs text-red-400">{errors.username.message}</p>
              )}
            </div>

            {/* Password */}
            <div>
              <label htmlFor="password" className="block text-sm font-medium text-[hsl(215,20%,75%)] mb-1.5">
                Password
              </label>
              <div className="relative">
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  placeholder="Enter your password"
                  className={`w-full px-4 py-2.5 pr-11 rounded-xl bg-[hsl(222,35%,12%)] border text-white text-sm placeholder:text-[hsl(215,15%,35%)] focus:outline-none focus:ring-2 focus:ring-sky-500/50 transition-all duration-150 ${
                    errors.password ? 'border-red-500/60' : 'border-[hsl(222,25%,20%)] focus:border-sky-500/60'
                  }`}
                  {...register('password', { required: 'Password is required' })}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[hsl(215,15%,40%)] hover:text-[hsl(215,20%,65%)] transition-colors"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {errors.password && (
                <p className="mt-1.5 text-xs text-red-400">{errors.password.message}</p>
              )}
            </div>

            {/* Remember me */}
            <div className="flex items-center gap-2.5">
              <input
                id="rememberMe"
                type="checkbox"
                className="w-4 h-4 rounded border-[hsl(222,25%,25%)] bg-[hsl(222,35%,12%)] accent-sky-500 cursor-pointer"
                {...register('rememberMe')}
              />
              <label htmlFor="rememberMe" className="text-sm text-[hsl(215,20%,60%)] cursor-pointer select-none">
                Keep me signed in
              </label>
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={isLoading}
              className="w-full flex items-center justify-center gap-2.5 px-4 py-2.5 rounded-xl bg-sky-500 hover:bg-sky-400 disabled:bg-sky-500/50 disabled:cursor-not-allowed text-white font-semibold text-sm transition-all duration-150 active:scale-[0.98] shadow-lg shadow-sky-500/20"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Authenticating…</span>
                </>
              ) : (
                <>
                  <Shield className="w-4 h-4" />
                  <span>Sign In</span>
                </>
              )}
            </button>
          </form>

          {/* Demo credentials box */}
          <div className="mt-7 rounded-xl bg-[hsl(222,35%,11%)] border border-[hsl(222,25%,18%)] p-4">
            <div className="flex items-center gap-2 mb-3">
              <div className="w-1.5 h-1.5 rounded-full bg-sky-400" />
              <span className="text-xs font-semibold text-[hsl(215,20%,65%)] uppercase tracking-wider">Demo Credentials</span>
            </div>
            <div className="space-y-2.5">
              <div className="flex items-start gap-3">
                <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-purple-500/15 border border-purple-500/25 text-purple-300 text-xs font-medium font-mono flex-shrink-0 mt-0.5">
                  ADMIN
                </span>
                <div>
                  <p className="text-[hsl(215,20%,75%)] text-xs font-mono">admin / admin123</p>
                  <p className="text-[hsl(215,15%,40%)] text-xs mt-0.5">City-wide map, all wards, team management</p>
                </div>
              </div>
              <div className="w-full h-px bg-[hsl(222,25%,16%)]" />
              <div className="flex items-start gap-3">
                <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-sky-500/15 border border-sky-500/25 text-sky-300 text-xs font-medium font-mono flex-shrink-0 mt-0.5">
                  OFFICER
                </span>
                <div>
                  <p className="text-[hsl(215,20%,75%)] text-xs font-mono">officer1 / officer123</p>
                  <p className="text-[hsl(215,15%,40%)] text-xs mt-0.5">Ward 05 view, live alerts, action cards</p>
                </div>
              </div>
            </div>
          </div>

          <p className="mt-6 text-center text-xs text-[hsl(215,15%,35%)]">
            Authorized personnel only · Brihanmumbai Flood Control Division
          </p>
        </div>
      </div>
    </div>
  );
}