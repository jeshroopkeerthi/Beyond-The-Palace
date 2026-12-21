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
    <div className="grid min-h-screen w-full bg-[#FFFAF1] lg:grid-cols-[1.05fr_0.95fr]">
      {/* Left cover / editorial gradient panel matching reference screenshot */}
      <aside className="relative flex flex-col justify-between overflow-hidden bg-gradient-to-b from-[#EDE9DE] via-[#9D988E] to-[#5E5B55] px-7 py-8 text-white sm:px-12 sm:py-12">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 -top-24 size-80 rounded-full border border-white/15"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 -left-24 size-72 rounded-full bg-[#C9982E]/15 blur-3xl"
        />

        <div className="relative z-10 flex items-center justify-between">
          <Link
            to="/"
            className="inline-flex min-h-10 items-center gap-2 rounded-full bg-white/15 px-3.5 text-[11px] font-bold text-[#0F1115] backdrop-blur-sm transition-colors duration-200 hover:bg-white/25"
          >
            <ArrowLeft className="size-3.5" /> Portal selection
          </Link>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-black/20 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.14em] text-white backdrop-blur-sm">
            {isTraveler ? <Compass className="size-3.5 text-[#F0C259]" /> : <Store className="size-3.5 text-[#F0C259]" />}
            {isTraveler ? 'Traveler' : 'Artisan'}
          </span>
        </div>

        <div className="relative z-10 mt-14 lg:mt-0">
          <p className="text-[11px] font-extrabold uppercase tracking-[0.26em] text-[#D9A73A]">
            Beyond The Palace
          </p>
          <h1 className="mt-3 font-display text-[48px] font-medium leading-[0.98] tracking-[-0.03em] text-white sm:text-[62px]">
            {isTraveler ? (
              <>
                Heritage
                <br />
                Explorer
              </>
            ) : (
              <>
                Artisan
                <br />
                Studio Core
              </>
            )}
          </h1>
          <p className="mt-4 max-w-md text-sm leading-6 text-white/90 sm:text-base">
            {isTraveler
              ? 'Uncover hidden craft studios, local artisans, heritage trails & verified provenance across Mysuru.'
              : 'Manage walk-ins, list artifact price ranges, issue authentic QR tags & keep 100% of your earnings.'}
          </p>
        </div>

        <div className="relative z-10 mt-10 hidden grid-cols-3 gap-3 border-t border-white/20 pt-6 lg:grid">
          <div>
            <p className="numeric font-display text-2xl font-semibold text-white">0%</p>
            <p className="mt-0.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-white/75">
              Platform Fee
            </p>
          </div>
          <div>
            <p className="font-display text-2xl font-semibold text-white">Live</p>
            <p className="mt-0.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-white/75">
              Studio Status
            </p>
          </div>
          <div>
            <p className="font-display text-2xl font-semibold text-white">QR</p>
            <p className="mt-0.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-white/75">
              Verified Origin
            </p>
          </div>
        </div>
      </aside>

      {/* Right clean warm-ivory login panel matching reference screenshot */}
      <main className="flex flex-col items-center justify-center bg-[#FFFAF1] px-6 py-10 sm:px-12">
        <div className="w-full max-w-sm">
          <div className="mb-8">
            <p className="font-display text-[36px] font-bold leading-none tracking-[-0.03em] text-[#0F1115]">
              Beyond <span className="text-[#C9982E]">The Palace</span>
            </p>
            <h2 className="mt-5 font-display text-[28px] font-medium tracking-[-0.02em] text-[#0F1115]">
              {isSignUp ? (isArtisan ? 'Apply as Artisan' : 'Create Account') : 'Welcome Back'}
            </h2>
            <p className="mt-1.5 text-[10px] font-extrabold uppercase tracking-[0.22em] text-[#5C6370]">
              {isTraveler ? 'Access the Heritage Core' : 'Access the Artisan Core'}
            </p>
          </div>

          {!isConfigured && (
            <div className="mb-5 flex gap-2.5 rounded-2xl border border-[#C9982E]/40 bg-[#C9982E]/10 p-3.5 text-[11px] leading-5 text-[#0F1115]">
              <AlertCircle className="mt-0.5 size-4 shrink-0 text-[#C9982E]" />
              <div>
                <p className="font-bold">Supabase not connected yet</p>
                <p className="mt-0.5 text-[#5C6370]">
                  Add <strong>VITE_SUPABASE_URL</strong> and <strong>VITE_SUPABASE_ANON_KEY</strong>{' '}
                  to your <code className="rounded bg-white px-1">.env</code> file and restart.
                </p>
              </div>
            </div>
          )}

          <div
            className="mb-6 grid grid-cols-2 rounded-full border border-[#E4DFD4] bg-[#F1F4F8] p-1"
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
              className={`min-h-10 rounded-full text-[11px] font-bold transition-all duration-200 ${
                isSignUp ? 'text-[#5C6370]' : 'bg-[#0F1115] text-white shadow-sm'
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
              className={`min-h-10 rounded-full text-[11px] font-bold transition-all duration-200 ${
                isSignUp ? 'bg-[#0F1115] text-white shadow-sm' : 'text-[#5C6370]'
              }`}
            >
              {isArtisan ? 'Apply' : 'Create account'}
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-3.5">
            {isSignUp && (
              <div className="relative">
                <input
                  id={`${portal}-display-name`}
                  name="displayName"
                  required
                  minLength={2}
                  maxLength={80}
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  placeholder="Full Display Name"
                  autoComplete="name"
                  className="min-h-13 w-full rounded-full border border-[#E2E7EE] bg-[#F1F4F8] px-5 text-sm font-medium text-[#0F1115] placeholder:text-[#6B7280] focus:border-[#C9982E] focus:bg-white focus:outline-none"
                />
              </div>
            )}

            <div className="relative">
              <Mail className="pointer-events-none absolute left-5 top-4 size-4 text-[#6B7280]" />
              <input
                id={`${portal}-email`}
                name="email"
                required
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Email Address"
                autoComplete="email"
                className="min-h-13 w-full rounded-full border border-[#E2E7EE] bg-[#F1F4F8] pl-12 pr-5 text-sm font-medium text-[#0F1115] placeholder:text-[#6B7280] focus:border-[#C9982E] focus:bg-white focus:outline-none"
              />
            </div>

            <div className="relative">
              <LockKeyhole className="pointer-events-none absolute left-5 top-4 size-4 text-[#6B7280]" />
              <input
                id={`${portal}-password`}
                name="password"
                required
                type={showPassword ? 'text' : 'password'}
                minLength={8}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Password"
                autoComplete={isSignUp ? 'new-password' : 'current-password'}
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

            {isSignUp && isArtisan && (
              <div className="space-y-2 rounded-2xl border border-[#C9982E]/40 bg-[#C9982E]/10 p-3.5">
                <div className="flex items-start gap-2">
                  <ShieldAlert className="mt-0.5 size-4 shrink-0 text-[#0F1115]" />
                  <div>
                    <p className="text-[11px] font-bold text-[#0F1115]">
                      Artisan license required for verification
                    </p>
                    <p className="mt-0.5 text-[10px] leading-4 text-[#5C6370]">
                      Upload your artisan license or GI craft card (JPG, PNG, or PDF, max 2 MB).
                      Accounts open only after admin approval.
                    </p>
                  </div>
                </div>

                <label
                  htmlFor="artisan-license-upload"
                  className={`pressable flex min-h-12 cursor-pointer items-center justify-center gap-2 rounded-full border border-dashed px-4 text-center text-[11px] font-bold ${
                    licenseFileName
                      ? 'border-[#1E5B45] bg-[#1E5B45]/10 text-[#1E5B45]'
                      : 'border-[#0F1115]/30 bg-white text-[#0F1115]'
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
                    className="max-h-28 w-full rounded-xl border border-[#E4DFD4] bg-white object-contain"
                  />
                )}
              </div>
            )}

            {error && (
              <p
                role="alert"
                className="rounded-2xl bg-[#9F2525]/10 p-3 text-[11px] font-semibold leading-5 text-[#9F2525]"
              >
                {error}
              </p>
            )}

            {status && (
              <p
                role="status"
                className="rounded-2xl bg-[#1E5B45]/10 p-3 text-[11px] font-semibold leading-5 text-[#1E5B45]"
              >
                {status}
              </p>
            )}

            <button
              disabled={loading || !isConfigured}
              type="submit"
              className="pressable mt-2 flex min-h-14 w-full items-center justify-center gap-2 rounded-full bg-[#050505] text-[12px] font-extrabold uppercase tracking-[0.2em] text-white shadow-lifted transition-colors duration-200 hover:bg-[#1E2026] disabled:opacity-60"
            >
              {loading && <LoaderCircle className="size-4 animate-spin" />}
              {isSignUp
                ? isArtisan
                  ? 'Submit Application'
                  : 'Create Account'
                : 'Enter the Gates'}
            </button>
          </form>

          {!isSignUp && (
            <button
              type="button"
              disabled={loading || !isConfigured}
              onClick={handleResetPassword}
              className="mt-2 min-h-10 w-full text-[11px] font-bold text-[#5C6370] hover:text-[#0F1115] disabled:opacity-50"
            >
              Forgot password?
            </button>
          )}

          <div className="my-4 flex items-center gap-3 text-[9px] font-bold uppercase tracking-[0.16em] text-[#6B7280]">
            <span className="h-px flex-1 bg-[#E4DFD4]" />
            or continue with
            <span className="h-px flex-1 bg-[#E4DFD4]" />
          </div>

          <button
            type="button"
            disabled={loading || !isConfigured}
            onClick={handleGoogle}
            className="flex min-h-12 w-full items-center justify-center gap-2.5 rounded-full border border-[#D4D8DF] bg-white px-4 text-xs font-semibold text-[#0F1115] transition-colors duration-200 hover:bg-[#F1F4F8] disabled:opacity-60"
          >
            <GoogleIcon /> Continue with Google
          </button>

          <p className="mt-6 text-center text-[10px] leading-5 text-[#6B7280]">
            Verified securely through Supabase Auth.
          </p>
        </div>
      </main>
    </div>
  );
}
