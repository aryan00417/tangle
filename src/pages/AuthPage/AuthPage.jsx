import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import { InkCard } from '../../components/InkCard/InkCard.jsx';
import { InkButton } from '../../components/InkButton/InkButton.jsx';
import { Knot } from '../../components/Knot/Knot.jsx';
import { SpeechTag } from '../../components/SpeechTag/SpeechTag.jsx';
import styles from './AuthPage.module.css';

export function AuthPage() {
  const { user, profile, configured, sendEmailOtp, signOut } = useAuth();

  const [email, setEmail] = useState('');
  const [linkSent, setLinkSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState('');
  const [error, setError] = useState('');

  if (user) {
    return (
      <main className={styles.page}>
        <header className={styles.topbar}>
          <Link to="/" className={styles.brand}>
            <Knot size={30} state="untied" label="Tangle home" />
            <span>Tangle</span>
          </Link>
        </header>

        <InkCard seed="auth-signed-in" attachment="tape" tilt={-0.7} shiver={false}>
          <SpeechTag icon="check" redDot shiver={false}>
            Signed in
          </SpeechTag>
          <h1 className={styles.title}>You&apos;re in.</h1>
          <p className={styles.lead}>
            Signed in as <strong>{user.email}</strong>
            {profile?.nickname ? ` (${profile.nickname})` : ''}.
          </p>
          <div className={styles.row}>
            <InkButton to="/classic" variant="primary">
              Start browsing
            </InkButton>
            <InkButton to="/hub" variant="secondary">
              Open Hub
            </InkButton>
            <InkButton
              variant="ghost"
              size="sm"
              onClick={async () => {
                await signOut();
                setLinkSent(false);
                setStatus('Signed out.');
              }}
            >
              Sign out
            </InkButton>
          </div>
        </InkCard>
      </main>
    );
  }

  const handleSendLink = async (e) => {
    e.preventDefault();
    setError('');
    setStatus('');
    setBusy(true);
    const { error: err } = await sendEmailOtp(email);
    setBusy(false);
    if (err) {
      setError(err.message);
      return;
    }
    setLinkSent(true);
    setStatus(`Check ${email.trim()} and click "Sign in" in the email we just sent.`);
  };

  return (
    <main className={styles.page}>
      <header className={styles.topbar}>
        <Link to="/" className={styles.brand}>
          <Knot size={30} state="tied" label="Tangle home" />
          <span>Tangle</span>
        </Link>
        <Link to="/classic" className={styles.stamp}>
          browse first
        </Link>
      </header>

      <InkCard seed="auth-card" attachment="tape" tilt={-0.6} shiver={false}>
        <SpeechTag icon="lock" redDot shiver={false}>
          No password needed
        </SpeechTag>
        <h1 className={styles.title}>Sign in to Tangle.</h1>
        <p className={styles.lead}>
          Enter your email and we&apos;ll send a one-time sign-in link. Click it and you&apos;re
          right back in.
        </p>

        {!configured ? (
          <div className={styles.message}>
            Supabase env vars are missing — check <code>.env.local</code>.
          </div>
        ) : null}

        {!linkSent ? (
          <form className={styles.form} onSubmit={handleSendLink}>
            <div className={styles.field}>
              <label htmlFor="magic-email" className={styles.label}>
                Email address
              </label>
              <input
                id="magic-email"
                type="email"
                required
                placeholder="you@example.com"
                className={styles.input}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>

            <InkButton type="submit" variant="primary" disabled={busy || !email.trim()}>
              {busy ? 'Sending link…' : 'Send sign-in link'}
            </InkButton>
          </form>
        ) : (
          <div className={styles.form}>
            <div className={styles.message} role="status">
              <strong>Check your inbox.</strong>
              <div style={{ marginTop: '0.3rem' }}>{status}</div>
            </div>

            <div className={styles.row}>
              <InkButton
                variant="secondary"
                size="sm"
                disabled={busy}
                onClick={handleSendLink}
              >
                {busy ? 'Sending…' : 'Send link again'}
              </InkButton>
              <InkButton
                variant="ghost"
                size="sm"
                onClick={() => {
                  setLinkSent(false);
                  setStatus('');
                  setError('');
                }}
              >
                Use a different email
              </InkButton>
            </div>
          </div>
        )}

        {error ? (
          <p className={styles.message} style={{ marginTop: '1rem' }} role="alert">
            {error}
          </p>
        ) : null}

        <p className={styles.stamp} style={{ marginTop: '1rem' }}>
          6-digit OTP (via custom SMTP) and mobile number verification will be added before launch.
        </p>
      </InkCard>
    </main>
  );
}
