import {
  AlertCircle,
  ArrowLeft,
  Compass,
  Eye,
  EyeOff,
  FileCheck2,
  LoaderCircle,
  LockKeyhole,
  Mail,
  ShieldAlert,
  Store,
  Upload,
} from 'lucide-react';
import { type ChangeEvent, type FormEvent, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import type { Portal } from '../types';

function GoogleIcon() {
  return (
    <svg aria-hidden="true" className="size-[18px]" viewBox="0 0 24 24">
      <path
        fill="#4285F4"
        d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"
      />
      <path
        fill="#FBBC05"
        d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"
      />
    </svg>
  );
}

export function AuthPage({ portal }: { portal: Portal }) {
  const navigate = useNavigate();
  const { user, isConfigured, signIn, signUp, signInWithGoogle, resetPassword } = useAuth();
  const [isSignUp, setIsSignUp] = useState(false);
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [licenseFileName, setLicenseFileName] = useState('');
  const [licenseDataUrl, setLicenseDataUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [status, setStatus] = useState('');

  const isTraveler = portal === 'traveler';
  const isArtisan = portal === 'artisan';
  const targetHome = isTraveler ? '/traveler' : '/artisan';

  useEffect(() => {
    if (user && user.portal === portal) {
      navigate(targetHome, { replace: true });
    }
  }, [user, portal, navigate, targetHome]);

  const handleLicenseChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    setError('');
    if (!file) {
      setLicenseFileName('');
      setLicenseDataUrl('');
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      setError('License file must be under 2 MB (JPG, PNG, or PDF).');
      e.target.value = '';
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setLicenseFileName(file.name);
        setLicenseDataUrl(reader.result);
      }
    };
    reader.onerror = () => {
      setError('Could not read the selected file. Please try another copy.');
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setStatus('');
    try {
      if (isSignUp) {
        if (isArtisan && (!licenseFileName || !licenseDataUrl)) {
          throw new Error('Please upload a copy of your artisan license to apply.');
        }
        const message = await signUp(
          displayName,
          email,
          password,
          portal,
          isArtisan ? { licenseFileName, licenseDataUrl } : undefined,
        );
        if (message) {
          setStatus(message);
          return;
        }
      } else {
        await signIn(email, password, portal);
      }
      navigate(targetHome, { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'We could not complete that request.');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogle = async () => {
    setLoading(true);
    setError('');
    try {
      await signInWithGoogle(portal);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Google sign-in could not be completed.');
      setLoading(false);
    }
  };

  const handleResetPassword = async () => {
    if (!email.trim()) {
      setError('Enter your email first, then choose forgot password.');
      return;
    }
    setLoading(true);
    setError('');
    setStatus('');
    try {
      await resetPassword(email);
      setStatus('Password reset instructions have been sent to your email.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not send reset email.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="paper-texture flex min-h-screen items-center justify-center bg-background px-4 py-8">
      <main className="w-full max-w-md overflow-hidden rounded-[30px] border border-border bg-card shadow-lifted">
        <div className="bg-primary px-6 py-7 text-primary-foreground">
          <Link
            to="/"
            className="inline-flex min-h-11 items-center gap-2 text-[11px] font-bold text-primary-foreground/75"
          >
            <ArrowLeft className="size-4" /> Portal selection
          </Link>
          <div className="mt-4 flex items-center gap-3">
            <span className="flex size-12 items-center justify-center rounded-2xl bg-primary-foreground/10">
              {isTraveler ? (
                <Compass className="size-6 text-heritage" />
              ) : (
                <Store className="size-6 text-heritage" />
              )}
            </span>
            <div>
              <p className="text-[9px] font-bold uppercase tracking-[0.18em] text-heritage">
                Beyond the Palace
              </p>
              <h1 className="mt-1 font-display text-3xl font-semibold">
                {isTraveler ? 'Traveler' : 'Artisan'} portal
              </h1>
            </div>
          </div>
          <p className="mt-4 text-xs leading-5 text-primary-foreground/70">
            {isTraveler
              ? 'Your trails, passes, live map, and craft scans—in one traveler-only space.'
              : 'Your studio, guests, earnings, and craft tags—in one artisan-only space.'}
          </p>
        </div>

        <div className="p-6">
          {!isConfigured && (
            <div className="mb-5 flex gap-2.5 rounded-2xl border border-heritage/40 bg-ochre-soft p-3.5 text-[11px] leading-5 text-foreground">
              <AlertCircle className="mt-0.5 size-4 shrink-0 text-primary" />
              <div>
                <p className="font-bold text-primary">Supabase not connected yet</p>
                <p className="mt-0.5 text-muted-foreground">
                  Copy <code className="rounded bg-background px-1 py-0.5">.env.example</code> to{' '}
                  <code className="rounded bg-background px-1 py-0.5">.env</code>, add your{' '}
                  <strong>VITE_SUPABASE_URL</strong> and{' '}
                  <strong>VITE_SUPABASE_ANON_KEY</strong>, run{' '}
                  <code className="rounded bg-background px-1 py-0.5">supabase/schema.sql</code>,
                  then restart the dev server.
                </p>
              </div>
            </div>
          )}

          <div
            className="grid grid-cols-2 rounded-full border border-border bg-background p-1"
            role="group"
            aria-label="Sign in or create account"
          >
            <button
              type="button"
              aria-pressed={!isSignUp}
              onClick={() => {
                setIsSignUp(false);
                setError('');
              }}
              className={`min-h-11 rounded-full text-xs font-bold ${
                isSignUp ? 'text-muted-foreground' : 'bg-primary text-primary-foreground'
              }`}
            >
              Sign in
            </button>
            <button
              type="button"
              aria-pressed={isSignUp}
              onClick={() => {
                setIsSignUp(true);
                setError('');
              }}
              className={`min-h-11 rounded-full text-xs font-bold ${
                isSignUp ? 'bg-primary text-primary-foreground' : 'text-muted-foreground'
              }`}
            >
              Create account
            </button>
          </div>

          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            {isSignUp && (
              <label htmlFor={`${portal}-display-name`} className="block text-xs font-bold">
                Display name
                <input
                  id={`${portal}-display-name`}
                  name="displayName"
                  required
                  minLength={2}
                  maxLength={80}
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  autoComplete="name"
                  className="mt-2 min-h-12 w-full rounded-xl border border-input bg-background px-3 text-sm font-medium"
                />
              </label>
            )}

            <label htmlFor={`${portal}-email`} className="block text-xs font-bold">
              Email address
              <div className="relative mt-2">
                <Mail className="absolute left-3 top-3.5 size-4 text-muted-foreground" />
                <input
                  id={`${portal}-email`}
                  name="email"
                  required
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  autoComplete="email"
                  className="min-h-12 w-full rounded-xl border border-input bg-background pl-10 pr-3 text-sm font-medium"
                />
              </div>
            </label>

            <label htmlFor={`${portal}-password`} className="block text-xs font-bold">
              Password
              <div className="relative mt-2">
                <LockKeyhole className="absolute left-3 top-3.5 size-4 text-muted-foreground" />
                <input
                  id={`${portal}-password`}
                  name="password"
                  required
                  type={showPassword ? 'text' : 'password'}
                  minLength={8}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete={isSignUp ? 'new-password' : 'current-password'}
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

            {isSignUp && isArtisan && (
              <div className="space-y-2 rounded-2xl border border-heritage/40 bg-ochre-soft/60 p-3.5">
                <div className="flex items-start gap-2">
                  <ShieldAlert className="mt-0.5 size-4 shrink-0 text-primary" />
                  <div>
                    <p className="text-[11px] font-bold text-primary">
                      Artisan license required for verification
                    </p>
                    <p className="mt-0.5 text-[10px] leading-4 text-muted-foreground">
                      Upload a copy of your artisan license or GI craft card (JPG, PNG, or PDF,
                      max 2 MB). Your account cannot be opened until our admin approves it.
                    </p>
                  </div>
                </div>

                <label
                  htmlFor="artisan-license-upload"
                  className={`pressable flex min-h-14 cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed px-3 py-2 text-center text-[11px] font-bold ${
                    licenseFileName
                      ? 'border-live bg-emerald-soft text-live'
                      : 'border-primary/40 bg-background text-primary'
                  }`}
                >
                  {licenseFileName ? (
                    <>
                      <FileCheck2 className="size-4 shrink-0" />
                      <span className="truncate">{licenseFileName}</span>
                    </>
                  ) : (
                    <>
                      <Upload className="size-4 shrink-0" />
                      <span>Upload artisan license copy *</span>
                    </>
                  )}
                  <input
                    id="artisan-license-upload"
                    type="file"
                    accept="image/*,.pdf"
                    required
                    onChange={handleLicenseChange}
                    className="sr-only"
                  />
                </label>

                {licenseDataUrl && licenseDataUrl.startsWith('data:image/') && (
                  <img
                    src={licenseDataUrl}
                    alt="Uploaded artisan license preview"
                    className="max-h-32 w-full rounded-xl border border-border object-contain bg-background"
                  />
                )}
              </div>
            )}

            {error && (
              <p
                role="alert"
                className="rounded-xl bg-destructive/10 p-3 text-[11px] font-semibold leading-5 text-destructive"
              >
                {error}
              </p>
            )}

            {status && (
              <p
                role="status"
                className="rounded-xl bg-emerald-soft p-3 text-[11px] font-semibold leading-5 text-live"
              >
                {status}
              </p>
            )}

            <button
              disabled={loading || !isConfigured}
              type="submit"
              className="pressable flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-primary text-xs font-bold text-primary-foreground disabled:opacity-60"
            >
              {loading && <LoaderCircle className="size-4 animate-spin" />}
              {isSignUp ? `Create ${portal} account` : `Sign in to ${portal} portal`}
            </button>
          </form>

          {!isSignUp && (
            <button
              type="button"
              disabled={loading || !isConfigured}
              onClick={handleResetPassword}
              className="mt-2 min-h-11 w-full text-[11px] font-bold text-primary disabled:opacity-50"
            >
              Forgot password?
            </button>
          )}

          <div className="my-4 flex items-center gap-3 text-[9px] font-bold uppercase tracking-[0.12em] text-muted-foreground">
            <span className="h-px flex-1 bg-border" />
            or continue with
            <span className="h-px flex-1 bg-border" />
          </div>

          <button
            type="button"
            disabled={loading || !isConfigured}
            onClick={handleGoogle}
            className="flex min-h-12 w-full items-center justify-center gap-2.5 rounded-full border border-[#747775] bg-white px-3 text-sm font-medium text-[#1F1F1F] disabled:opacity-60"
          >
            <GoogleIcon /> Continue with Google
          </button>

          <p className="mt-5 text-center text-[10px] leading-5 text-muted-foreground">
            Portal access is verified securely through Supabase Auth.
          </p>
        </div>
      </main>
    </div>
  );
}
