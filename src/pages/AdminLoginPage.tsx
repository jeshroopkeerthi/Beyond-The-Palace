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
    <div className="paper-texture flex min-h-screen items-center justify-center bg-background px-4 py-8">
      <main className="w-full max-w-md overflow-hidden rounded-[30px] border border-border bg-card shadow-lifted">
        <div className="bg-foreground px-6 py-7 text-background">
          <div className="flex items-center gap-3">
            <span className="flex size-12 items-center justify-center rounded-2xl bg-background/10">
              <ShieldCheck className="size-6 text-heritage" />
            </span>
            <div>
              <p className="text-[9px] font-bold uppercase tracking-[0.18em] text-heritage">
                Internal Console
              </p>
              <h1 className="mt-1 font-display text-3xl font-semibold">Admin access</h1>
            </div>
          </div>
          <p className="mt-4 text-xs leading-5 text-background/70">
            Authorized administrators only. Review artisan licenses, approve studio accounts, and
            monitor app activity.
          </p>
        </div>

        <div className="p-6">
          {!isConfigured && (
            <div className="mb-5 flex gap-2.5 rounded-2xl border border-heritage/40 bg-ochre-soft p-3.5 text-[11px] leading-5">
              <AlertCircle className="mt-0.5 size-4 shrink-0 text-primary" />
              <p className="text-muted-foreground">
                Supabase is not connected yet. Configure <code className="rounded bg-background px-1">.env</code>{' '}
                and run <code className="rounded bg-background px-1">supabase/schema.sql</code>.
              </p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <label htmlFor="admin-email" className="block text-xs font-bold">
              Admin email
              <div className="relative mt-2">
                <Mail className="absolute left-3 top-3.5 size-4 text-muted-foreground" />
                <input
                  id="admin-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  autoComplete="email"
                  className="min-h-12 w-full rounded-xl border border-input bg-background pl-10 pr-3 text-sm font-medium"
                />
              </div>
            </label>

            <label htmlFor="admin-password" className="block text-xs font-bold">
              Password
              <div className="relative mt-2">
                <LockKeyhole className="absolute left-3 top-3.5 size-4 text-muted-foreground" />
                <input
                  id="admin-password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="current-password"
                  className="min-h-12 w-full rounded-xl border border-input bg-background pl-10 pr-12 text-sm font-medium"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-1 top-0.5 flex size-11 items-center justify-center text-muted-foreground"
                >
                  {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                </button>
              </div>
            </label>

            {error && (
              <p
                role="alert"
                className="rounded-xl bg-destructive/10 p-3 text-[11px] font-semibold leading-5 text-destructive"
              >
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading || !isConfigured}
              className="pressable flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-foreground text-xs font-bold text-background disabled:opacity-60"
            >
              {loading && <LoaderCircle className="size-4 animate-spin" />}
              Sign in to Admin Portal
            </button>
          </form>

          <p className="mt-5 text-center text-[10px] leading-5 text-muted-foreground">
            Admin accounts are assigned directly in Supabase by setting{' '}
            <code className="rounded bg-background px-1">portal = &apos;admin&apos;</code> in{' '}
            <code className="rounded bg-background px-1">public.profiles</code>.
          </p>
        </div>
      </main>
    </div>
  );
}
