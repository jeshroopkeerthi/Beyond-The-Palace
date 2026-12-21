import { AlertCircle, Eye, EyeOff, LoaderCircle, LockKeyhole, Mail, ShieldCheck } from 'lucide-react';
import { type FormEvent, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export function AdminLoginPage() {
  const navigate = useNavigate();
  const { user, isConfigured, signIn } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (user?.portal === 'admin') {
      navigate('/admin', { replace: true });
    }
  }, [user, navigate]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      await signIn(email, password, 'admin');
      navigate('/admin', { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Admin sign-in failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="grid min-h-screen w-full bg-[#F9F6F0] lg:grid-cols-[1.05fr_0.95fr]">
      <aside className="relative flex flex-col justify-between overflow-hidden bg-gradient-to-b from-[#3D462B] via-[#313922] to-[#1F2416] px-7 py-8 text-[#F9F6F0] sm:px-12 sm:py-12">
        <div className="relative z-10">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-black/20 px-3.5 py-1.5 text-[10px] font-bold uppercase tracking-[0.16em] text-[#C69C46]">
            <ShieldCheck className="size-3.5" /> Internal Operations
          </span>
        </div>
        <div className="relative z-10 mt-14 lg:mt-0">
          <p className="text-[11px] font-extrabold uppercase tracking-[0.26em] text-[#C69C46]">
            Beyond The Palace
          </p>
          <h1 className="mt-3 font-display text-[46px] font-medium leading-[0.98] tracking-[-0.03em] text-white sm:text-[60px]">
            Admin
            <br />
            Command
          </h1>
          <p className="mt-4 max-w-md text-sm leading-6 text-white/90">
            Verify artisan licenses, approve studio accounts, monitor artifact pricing, and review
            platform activity in real time.
          </p>
        </div>
        <p className="relative z-10 mt-10 text-[10px] font-semibold uppercase tracking-[0.16em] text-white/65">
          Authorized personnel only
        </p>
      </aside>

      <main className="flex items-center justify-center bg-[#F9F6F0] px-6 py-10 sm:px-12">
        <div className="w-full max-w-sm">
          <div className="mb-8">
            <p className="font-display text-[32px] font-bold leading-none tracking-[-0.03em] text-[#3D462B]">
              Beyond <span className="text-[#C69C46]">The Palace</span>
            </p>
            <h2 className="mt-5 font-display text-[26px] font-medium text-[#23211D]">
              Admin Sign In
            </h2>
            <p className="mt-1.5 text-[10px] font-extrabold uppercase tracking-[0.22em] text-[#6B754E]">
              Access Operations Console
            </p>
          </div>

          {!isConfigured && (
            <div className="mb-5 flex gap-2.5 rounded-2xl border border-[#C9982E]/40 bg-[#C9982E]/10 p-3.5 text-[11px]">
              <AlertCircle className="mt-0.5 size-4 shrink-0 text-[#C9982E]" />
              <p className="text-[#5C6370]">
                Configure Supabase keys in <code className="rounded bg-white px-1">.env</code> first.
              </p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-3.5">
            <div className="relative">
              <Mail className="pointer-events-none absolute left-5 top-4 size-4 text-[#6B7280]" />
              <input
                id="admin-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Admin Email Address"
                autoComplete="email"
                className="min-h-13 w-full rounded-full border border-[#E2E7EE] bg-[#F1F4F8] pl-12 pr-5 text-sm font-medium text-[#0F1115] placeholder:text-[#6B7280] focus:border-[#C9982E] focus:bg-white focus:outline-none"
              />
            </div>

            <div className="relative">
              <LockKeyhole className="pointer-events-none absolute left-5 top-4 size-4 text-[#6B7280]" />
              <input
                id="admin-password"
                type={showPassword ? 'text' : 'password'}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Password"
                autoComplete="current-password"
                className="min-h-13 w-full rounded-full border border-[#E2E7EE] bg-[#F1F4F8] pl-12 pr-12 text-sm font-medium text-[#0F1115] placeholder:text-[#6B7280] focus:border-[#C9982E] focus:bg-white focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute right-2 top-1 flex size-11 items-center justify-center text-[#6B7280] hover:text-[#0F1115]"
              >
                {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
              </button>
            </div>

            {error && (
              <p
                role="alert"
                className="rounded-2xl bg-[#9F2525]/10 p-3 text-[11px] font-semibold text-[#9F2525]"
              >
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading || !isConfigured}
              className="pressable mt-2 flex min-h-14 w-full items-center justify-center gap-2 rounded-full bg-[#3D462B] text-[12px] font-extrabold uppercase tracking-[0.2em] text-[#F9F6F0] shadow-lifted transition-colors duration-200 hover:bg-[#2F3721] disabled:opacity-60"
            >
              {loading && <LoaderCircle className="size-4 animate-spin" />}
              Enter Console
            </button>
          </form>
        </div>
      </main>
    </div>
  );
}
