import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Lock, Mail } from 'lucide-react';
import { BrandLogo } from '../../components/ui/BrandLogo';
import { Button } from '../../components/ui/Button';
import { useApp } from '../../context/AppContext';

export const LoginPage: React.FC = () => {
  const { login } = useApp();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const nextErrors: Record<string, string> = {};
    if (!email.includes('@')) {
      nextErrors.email = 'Please enter a valid email address.';
    }
    if (password.length < 6) {
      nextErrors.password = 'Password must be at least 6 characters.';
    }
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setSubmitting(true);
    try {
      await login({ email, password });
      navigate('/dashboard');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-2 bg-[#17130F] text-slate-100">
      <div className="hidden lg:flex flex-col justify-between p-12 border-r border-slate-800/80 bg-[#201A15] relative overflow-hidden">
        <div className="absolute inset-0 bg-grid-pattern opacity-60 pointer-events-none" />
        <div className="relative z-10">
          <BrandLogo to="/" size="lg" showTagline />
        </div>
        <div className="relative z-10 max-w-md space-y-6">
          <h2 className="text-3xl font-bold text-white leading-tight">
            Always-on visibility into every endpoint you ship.
          </h2>
          <p className="text-sm text-slate-400 leading-relaxed">
            Track HTTP availability, latency percentiles, and consecutive-failure incidents from a
            single developer-first console.
          </p>
          <div className="space-y-3 pt-2">
            {[
              '30-second to 5-minute automated probe intervals',
              'Zero false alarms with configurable failure thresholds',
              'Instant email, Slack, and webhook incident alerts',
            ].map((item) => (
              <div key={item} className="flex items-center gap-2.5 text-sm text-slate-300">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>{item}</span>
              </div>
            ))}
          </div>
        </div>
        <p className="relative z-10 text-xs font-mono text-slate-500">
          DevPulse Reliability Console · Frontend Demo Mode
        </p>
      </div>

      <div className="flex items-center justify-center p-6 sm:p-10">
        <div className="w-full max-w-md space-y-7">
          <div className="lg:hidden">
            <BrandLogo to="/" />
          </div>

          <div>
            <h1 className="text-2xl font-bold text-white">Sign in to DevPulse</h1>
            <p className="text-sm text-slate-400 mt-1.5">
              Access your monitors, incidents, and analytics dashboard.
            </p>
          </div>

          <form
            onSubmit={handleSubmit}
            className="p-6 rounded-2xl bg-[#282019] border border-slate-800/90 space-y-4"
          >
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">
                Work or Personal Email
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-500 absolute left-3 top-3" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full h-10 pl-9 pr-3 rounded-lg bg-[#17130F] border border-slate-700/80 text-sm text-slate-100 focus:outline-none focus:border-emerald-500"
                  placeholder="you@domain.dev"
                />
              </div>
              {errors.email && <p className="text-xs text-red-400 mt-1">{errors.email}</p>}
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-medium text-slate-300">Password</label>
                <Link
                  to="/forgot-password"
                  className="text-xs text-emerald-400 hover:text-emerald-300"
                >
                  Forgot password?
                </Link>
              </div>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-500 absolute left-3 top-3" />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full h-10 pl-9 pr-3 rounded-lg bg-[#17130F] border border-slate-700/80 text-sm text-slate-100 focus:outline-none focus:border-emerald-500"
                  placeholder="••••••••"
                />
              </div>
              {errors.password && <p className="text-xs text-red-400 mt-1">{errors.password}</p>}
            </div>

            <Button type="submit" size="lg" className="w-full" isLoading={submitting}>
              Sign In
              <ArrowRight className="w-4 h-4" />
            </Button>
          </form>

          <p className="text-center text-sm text-slate-400">
            New to DevPulse?{' '}
            <Link to="/register" className="text-emerald-400 hover:text-emerald-300 font-medium">
              Create an account
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};
