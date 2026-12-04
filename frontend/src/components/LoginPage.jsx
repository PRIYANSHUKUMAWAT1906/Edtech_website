import { useState } from 'react';
import { ArrowLeft, ArrowRight, LoaderCircle, LockKeyhole } from 'lucide-react';
import { apiUrl } from '../api.js';

function LoginPage({ initialPlan, onBack, onAuthenticated }) {
  const [mode, setMode] = useState('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function submitCredentials(event) {
    event.preventDefault();
    setError('');
    setIsSubmitting(true);

    try {
      const response = await fetch(apiUrl(`/api/auth/${mode === 'login' ? 'login' : 'register'}`), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(
          mode === 'login'
            ? { email, password }
            : { name, email, password },
        ),
      });

      let data;
      try {
        data = await response.json();
      } catch {
        data = null;
      }

      if (!response.ok) {
        throw new Error(data?.error || 'We could not sign you in. Please try again.');
      }

      if (typeof data?.token !== 'string' || !data.token) {
        throw new Error('The server did not return a sign-in token. Please try again.');
      }

      onAuthenticated({ token: data.token, user: data.user });
    } catch (requestError) {
      setError(
        requestError instanceof TypeError
          ? 'Could not reach the TechMantra server. Please try again shortly.'
          : requestError instanceof Error
            ? requestError.message
            : 'We could not sign you in. Please try again.',
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="auth-page">
      <div className="auth-page-top">
        <a className="auth-brand" href="/" onClick={(event) => { event.preventDefault(); onBack(); }}>
          <span className="brand-symbol" aria-hidden="true"><span /><span /><span /></span>
          <span className="brand-name">TechMantra</span>
        </a>
        <a className="auth-back-link" href="/#plans" onClick={(event) => { event.preventDefault(); onBack(); }}>
          <ArrowLeft size={15} /> Back to plans
        </a>
      </div>

      <div className="auth-layout">
        <section className="auth-story">
          <p className="eyebrow"><span className="eyebrow-line" /> A LITTLE CLOSER TO WHAT’S NEXT</p>
          <h1>Good things<br />start with <em>you.</em></h1>
          <p className="auth-story-copy">
            Sign in to your TechMantra account or create one to continue exploring your learning options.
          </p>
          <div className="auth-story-note">
            <LockKeyhole size={17} strokeWidth={1.7} />
            <span>Your sign-in details go directly to the TechMantra authentication API.</span>
          </div>
          <span className="auth-story-decoration" aria-hidden="true">tm.</span>
        </section>

        <section className="auth-card" aria-labelledby="auth-title">
          <p className="auth-kicker">{initialPlan ? 'YOUR LEARNING PLAN' : 'WELCOME TO TECHMANTRA'}</p>
          {initialPlan && <p className="auth-selected-plan">{initialPlan}</p>}
          <h2 id="auth-title">{mode === 'login' ? 'Welcome back.' : 'Make an account.'}</h2>
          <p className="auth-card-copy">
            {mode === 'login'
              ? 'Enter your details to sign in and continue.'
              : 'A few details and you’re ready to get started.'}
          </p>
          {initialPlan && (
            <p className="auth-checkout-note">
              Sign-in is needed to continue. Plan enrollment and payment are not available yet.
            </p>
          )}

          <form className="auth-form" onSubmit={submitCredentials}>
            {mode === 'register' && (
              <label>
                Your name
                <input
                  type="text"
                  name="name"
                  value={name}
                  autoComplete="name"
                  minLength={2}
                  maxLength={100}
                  required
                  disabled={isSubmitting}
                  onChange={(event) => setName(event.target.value)}
                />
              </label>
            )}
            <label>
              Email address
              <input
                type="email"
                name="email"
                value={email}
                autoComplete="email"
                maxLength={254}
                required
                disabled={isSubmitting}
                onChange={(event) => setEmail(event.target.value)}
              />
            </label>
            <label>
              Password
              <input
                type="password"
                name="password"
                value={password}
                autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                minLength={8}
                maxLength={72}
                required
                disabled={isSubmitting}
                onChange={(event) => setPassword(event.target.value)}
              />
              {mode === 'register' && (
                <span className="auth-field-hint">Use at least 8 characters.</span>
              )}
            </label>

            {error && <p className="auth-error" role="alert">{error}</p>}

            <button className="auth-submit" type="submit" disabled={isSubmitting}>
              {isSubmitting ? (
                <><LoaderCircle size={16} className="auth-spinner" /> Please wait…</>
              ) : (
                <>{mode === 'login' ? 'Sign in' : 'Create account'} <ArrowRight size={16} /></>
              )}
            </button>
          </form>

          <p className="auth-switch">
            {mode === 'login' ? 'New to TechMantra?' : 'Already have an account?'}
            <button
              type="button"
              onClick={() => {
                setError('');
                setMode(mode === 'login' ? 'register' : 'login');
              }}
            >
              {mode === 'login' ? 'Create an account' : 'Sign in'}
            </button>
          </p>
          <p className="auth-privacy-note">
            Your password is hashed before it is stored. Never share it with anyone.
          </p>
        </section>
      </div>

      <footer className="auth-footer">
        <span>© 2026 TechMantra</span>
        <span>Learn at your own pace. Keep moving forward.</span>
      </footer>
    </main>
  );
}

export default LoginPage;
