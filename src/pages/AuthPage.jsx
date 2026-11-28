import { useState } from 'react';
import { Navigate } from 'react-router-dom';
import { Alert } from '../components/common/Alert.jsx';
import { Button } from '../components/common/Button.jsx';
import { Input } from '../components/common/Input.jsx';
import { LoadingSpinner } from '../components/common/LoadingSpinner.jsx';
import { useAuth } from '../contexts/AuthContext.jsx';
import { isSupabaseConfigured } from '../lib/supabase.js';
import { validateAuthForm } from '../utils/validation.js';

export function AuthPage() {
  const { user, authLoading, signIn, signUp } = useAuth();
  const [mode, setMode] = useState('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [infoMessage, setInfoMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (authLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50">
        <LoadingSpinner label="Loading GainTrack..." />
      </div>
    );
  }

  if (user) {
    return <Navigate to="/" replace />;
  }

  const handleSubmit = async (event) => {
    event.preventDefault();
    setServerError('');
    setInfoMessage('');

    const validation = validateAuthForm({ email, password });
    if (!validation.valid) {
      setErrors(validation.errors);
      return;
    }

    setErrors({});
    setSubmitting(true);

    try {
      if (mode === 'signin') {
        await signIn(validation.values);
      } else {
        const result = await signUp(validation.values);
        if (result?.user && !result?.session) {
          setInfoMessage(
            'Account created. Check your inbox to confirm your email address, then sign in.'
          );
          setMode('signin');
        }
      }
    } catch (err) {
      setServerError(err.message || 'Authentication failed.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-slate-50 px-4 py-10">
      <div className="w-full max-w-md space-y-6">
        <div className="text-center">
          <div className="mx-auto inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-600 text-base font-bold text-white shadow-sm">
            GT
          </div>
          <h1 className="mt-3 text-2xl font-semibold text-slate-900">GainTrack</h1>
          <p className="mt-1 text-sm text-slate-600">
            Simple weight logging and clear progress over time.
          </p>
        </div>

        {!isSupabaseConfigured && (
          <Alert variant="info" title="Supabase environment variables missing">
            Copy <code>.env.example</code> to <code>.env.local</code> and add your{' '}
            <code>VITE_SUPABASE_URL</code> and <code>VITE_SUPABASE_ANON_KEY</code>.
          </Alert>
        )}

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="mb-5 grid grid-cols-2 rounded-xl bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => {
                setMode('signin');
                setErrors({});
                setServerError('');
              }}
              className={`rounded-lg py-2 text-sm font-medium transition-colors ${
                mode === 'signin' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
              }`}
            >
              Sign in
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('signup');
                setErrors({});
                setServerError('');
              }}
              className={`rounded-lg py-2 text-sm font-medium transition-colors ${
                mode === 'signup' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
              }`}
            >
              Create account
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            {serverError && <Alert variant="error">{serverError}</Alert>}
            {infoMessage && <Alert variant="success">{infoMessage}</Alert>}

            <Input
              id="email"
              label="Email"
              type="email"
              autoComplete="email"
              placeholder="alex@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              error={errors.email}
              required
            />

            <Input
              id="password"
              label="Password"
              type="password"
              autoComplete={mode === 'signin' ? 'current-password' : 'new-password'}
              placeholder="At least 6 characters"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              error={errors.password}
              required
            />

            <Button
              type="submit"
              disabled={submitting || !isSupabaseConfigured}
              className="w-full"
            >
              {submitting
                ? 'Please wait...'
                : mode === 'signin'
                  ? 'Sign in'
                  : 'Create account'}
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
}
